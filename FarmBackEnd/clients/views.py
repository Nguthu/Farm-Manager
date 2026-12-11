from django.shortcuts import get_object_or_404, redirect, render
from django.contrib.auth import authenticate, login, logout
from django.contrib import messages
from django.contrib.auth.forms import UserCreationForm
from clients.forms import ClientForm
from clients.models import Client, Payment
from clients.serializers import ClientSerializer
from rest_framework import viewsets 
from rest_framework.permissions import AllowAny
from django_daraja.mpesa.core import MpesaClient

# Create your views here.
def client_register(request):
    if request.method == 'POST':
        form = UserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            messages.success(request, 'Registration successful!')
            return redirect('client_login')
    else:
        form = UserCreationForm()
    return render(request, 'register.html', {'form': form})


def client_login(request):
    if request.method == 'POST':
         email = request.POST.get('email')
         password = request.POST.get('password')
         user = authenticate(request, email=email, password=password)
         if user is not None:
            login(request, user)
            return redirect('client_dashboard')
         else:
            return render(request, 'login.html', {'error': 'Invalid email or password'})
    return render(request, 'login.html')

def client_dashboard(request):
    clients = Client.objects.all()
    return render(request, 'dashboard.html', {'clients': clients})


def client_logout(request):
    logout(request)
    return redirect('client_login')


def add_client(request):
    if request.method == 'POST':
        form = ClientForm(request.POST)
        if form.is_valid():
            form.save()
            return redirect('dashboard.html')
    else:
        form = ClientForm()
    return render(request, 'add_client.html', {'form' : form})



def edit_client(request, client_id):
    client = get_object_or_404(Client, client_id=client_id)
    form = ClientForm(
        request.POST if request.method == 'POST' else None,
        instance=client,
    )
    if request.method == 'POST' and form.is_valid():
        form.save()
        return redirect('client_dashboard')

    return render(request, 'edit_client.html', {'form' : form})


def delete_client(request, client_id):
    if request.method == 'POST':
        form = ClientForm(request.POST)
        if form.is_valid():
            form.delete()
            return redirect('dashboard.html')
    else:
        form = ClientForm()
    return render(request, 'delete_client.html', {'form' : form})

class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer
    permission_classes = [AllowAny]


def make_payment(request):
    if request.method == 'POST':
        client_name = request.POST.get('client_name')
        phone_number = request.POST.get('phone_number')
        amount = int(request.POST.get('amount'))

        # Create a new Payment object
        payment = Payment.objects.create(
            client_name=client_name, 
            phone_number=phone_number, 
            amount=amount
        )
        cl = MpesaClient()
        account_reference = "Farm Payment"
        transaction_desc = "Payment for farm products"
        callback_url = "https://darajambili.herokuapp.com/express-payment"
        response = cl.stk_push(
            phone_number, amount, 
            account_reference, 
            transaction_desc, 
            callback_url)

        payment.transaction_id = response.checkout_request_id
        payment.save()
        messages.success(request, f'STK Push sent. Please complete the payment on your phone.')

        # Redirect to a success page or render a success message
        return redirect('dashboard')

    return render(request, 'make_payment.html')