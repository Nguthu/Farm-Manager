import json
from decimal import Decimal, InvalidOperation

from django.shortcuts import get_object_or_404, redirect, render
from django.contrib.auth import authenticate, login, logout
from django.contrib import messages
from django.contrib.auth.forms import UserCreationForm
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from django.views.decorators.http import require_http_methods
from clients.forms import ClientForm
from clients.models import Client, ClientOrder, Livestock, Payment
from clients.serializers import (
    ClientOrderSerializer,
    ClientSerializer,
    LivestockSerializer,
)
from rest_framework import viewsets 
from rest_framework.permissions import IsAuthenticated
from django_daraja.mpesa.core import MpesaClient

# Create your views here.
def client_register(request):
    if request.method == 'POST':
        form = UserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            return redirect('client_dashboard')
    else:
        form = UserCreationForm()
    return render(request, 'register.html', {'form': form})


def client_login(request):
    if request.method == 'POST':
         username = request.POST.get('username')
         password = request.POST.get('password')
         user = authenticate(request, username=username, password=password)
         if user is not None:
            login(request, user)
            return redirect('client_dashboard')
         else:
            return render(request, 'login.html', {'error': 'Invalid username or password'})
    return render(request, 'login.html')

def client_dashboard(request):
    clients = Client.objects.all()
    return render(request, 'dashboard.html', {'clients': clients})


def client_logout(request):
    logout(request)
    return redirect('client_login')


@ensure_csrf_cookie
@require_http_methods(["GET"])
def auth_csrf(request):
    return JsonResponse({"detail": "CSRF cookie set"})


@ensure_csrf_cookie
@require_http_methods(["GET"])
def auth_session(request):
    if request.user.is_authenticated:
        return JsonResponse({
            "authenticated": True,
            "username": request.user.get_username(),
        })

    return JsonResponse({"authenticated": False})


@csrf_protect
@require_http_methods(["POST"])
def auth_register(request):
    try:
        registration_data = json.loads(request.body)
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({"error": "Invalid JSON body"}, status=400)

    if not isinstance(registration_data, dict):
        return JsonResponse({"error": "Invalid JSON body"}, status=400)

    form = UserCreationForm(registration_data)
    if not form.is_valid():
        errors = form.errors.get_json_data()
        first_error = next(
            (
                error["message"]
                for field_errors in errors.values()
                for error in field_errors
            ),
            "Registration details are invalid.",
        )
        return JsonResponse(
            {"error": first_error, "errors": errors},
            status=400,
        )

    user = form.save()
    login(request, user)
    return JsonResponse({
        "authenticated": True,
        "username": user.get_username(),
    })


@csrf_protect
@require_http_methods(["POST"])
def auth_login(request):
    try:
        credentials = json.loads(request.body)
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({"error": "Invalid JSON body"}, status=400)

    if not isinstance(credentials, dict):
        return JsonResponse({"error": "Invalid JSON body"}, status=400)

    username = credentials.get("username", "")
    password = credentials.get("password", "")
    user = authenticate(request, username=username, password=password)

    if user is None:
        return JsonResponse({"error": "Invalid username or password"}, status=401)

    login(request, user)
    return JsonResponse({
        "authenticated": True,
        "username": user.get_username(),
    })


@csrf_protect
@require_http_methods(["POST"])
def auth_logout(request):
    logout(request)
    return JsonResponse({"authenticated": False})


def add_client(request):
    if request.method == 'POST':
        form = ClientForm(request.POST)
        if form.is_valid():
            form.save()
            return redirect('client_dashboard')
    else:
        form = ClientForm()
    return render(request, 'add_client.html', {'form' : form})



def edit_client(request, client_id):
    client = get_object_or_404(Client, pk=client_id)
    if request.method == 'POST':
        form = ClientForm(request.POST, instance=client)
        if form.is_valid():
            form.save()
            return redirect('client_dashboard')
    else:
        form = ClientForm(instance=client)
    return render(request, 'edit_client.html', {'form' : form})


def delete_client(request, client_id):
    client = get_object_or_404(Client, pk=client_id)
    if request.method == 'POST':
        client.delete()
        return redirect('client_dashboard')

    form = ClientForm(instance=client)
    return render(request, 'delete_client.html', {'form' : form})

class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer
    permission_classes = [IsAuthenticated]


class LivestockViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Livestock.objects.filter(is_available=True)
    serializer_class = LivestockSerializer
    permission_classes = [IsAuthenticated]


class ClientOrderViewSet(viewsets.ModelViewSet):
    queryset = ClientOrder.objects.all().prefetch_related('livestock')
    serializer_class = ClientOrderSerializer
    permission_classes = [IsAuthenticated]


def make_payment(request):
    if request.method == 'POST':
        if not request.user.is_authenticated:
            return JsonResponse({"error": "Authentication required"}, status=401)

        if request.content_type == 'application/json':
            try:
                payment_data = json.loads(request.body)
            except (json.JSONDecodeError, UnicodeDecodeError):
                return JsonResponse({"error": "Invalid JSON body"}, status=400)

            if not isinstance(payment_data, dict):
                return JsonResponse({"error": "Invalid JSON body"}, status=400)

            client_id = payment_data.get("client_id")
            amount_value = payment_data.get("amount")

            try:
                client = Client.objects.get(pk=client_id)
            except (Client.DoesNotExist, TypeError, ValueError):
                return JsonResponse({"error": "Client not found"}, status=404)

            if not client.phone_number:
                return JsonResponse(
                    {"error": "This client does not have a phone number"},
                    status=400,
                )

            try:
                amount = Decimal(str(amount_value))
            except (InvalidOperation, TypeError, ValueError):
                return JsonResponse({"error": "Invalid payment amount"}, status=400)

            if (
                not amount.is_finite()
                or amount <= 0
                or amount != amount.to_integral_value()
            ):
                return JsonResponse(
                    {"error": "Payment amount must be a positive whole number"},
                    status=400,
                )

            try:
                response = MpesaClient().stk_push(
                    client.phone_number,
                    int(amount),
                    "Farm Payment",
                    "Payment for farm products",
                    "https://darajambili.herokuapp.com/express-payment",
                )
            except Exception as error:
                return JsonResponse(
                    {"error": f"Daraja payment request failed: {error}"},
                    status=502,
                )

            transaction_id = getattr(response, "checkout_request_id", None)
            if not transaction_id:
                return JsonResponse(
                    {"error": "Daraja did not return a checkout request ID"},
                    status=502,
                )

            Payment.objects.create(
                client_name=client.name,
                phone_number=client.phone_number,
                amount=amount,
                transaction_id=transaction_id,
            )

            return JsonResponse({
                "detail": "Payment prompt sent successfully",
                "transaction_id": transaction_id,
            })

        client_id = request.POST.get('client_id')
        amount_value = request.POST.get('amount')

        try:
            client = Client.objects.get(pk=client_id)
        except (Client.DoesNotExist, TypeError, ValueError):
            messages.error(request, "Unable to find the selected client.")
            return redirect('client_dashboard')

        if not client.phone_number:
            messages.error(request, "This client does not have a phone number.")
            return redirect('client_dashboard')

        try:
            amount = Decimal(str(amount_value))
        except (InvalidOperation, TypeError, ValueError):
            messages.error(request, "Please enter a valid payment amount.")
            return redirect('client_dashboard')

        if (
            not amount.is_finite()
            or amount <= 0
            or amount != amount.to_integral_value()
        ):
            messages.error(
                request,
                "Payment amount must be a positive whole number.",
            )
            return redirect('client_dashboard')

        # Create a new Payment object
        payment = Payment.objects.create(
            client_name=client.name,
            phone_number=client.phone_number,
            amount=amount,
        )
        cl = MpesaClient()
        account_reference = "Farm Payment"
        transaction_desc = "Payment for farm products"
        callback_url = "https://darajambili.herokuapp.com/express-payment"
        response = cl.stk_push(
            client.phone_number, int(amount),
            account_reference, 
            transaction_desc, 
            callback_url)

        payment.transaction_id = response.checkout_request_id
        payment.save()
        messages.success(request, f'STK Push sent. Please complete the payment on your phone.')

        # Redirect to a success page or render a success message
        return redirect('client_dashboard')

    return render(request, 'make_payment.html')