import json
from decimal import Decimal

from django.contrib.auth.models import User
from django.test import TestCase

from .models import Client, ClientOrder, Livestock, Payment


class LivestockAndOrderTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='test-user',
            password='test-password',
        )
        self.client.force_login(self.user)
        self.farm_client = Client.objects.create(
            name='Farm Buyer',
            email='buyer@example.com',
            phone_number='0712345678',
        )

    def test_available_livestock_is_listed(self):
        available = Livestock.objects.create(
            name='Heifer',
            price=Decimal('150000.00'),
            weight=Decimal('320.50'),
        )
        Livestock.objects.create(
            name='Sold Bull',
            price=Decimal('180000.00'),
            weight=Decimal('420.00'),
            is_available=False,
        )

        response = self.client.get('/clients/livestock/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            [{
                'livestock_id': available.livestock_id,
                'name': 'Heifer',
                'price': '150000.00',
                'weight': '320.50',
            }],
        )

    def test_order_uses_selected_livestock_prices(self):
        first = Livestock.objects.create(
            name='Heifer',
            price=Decimal('120000.00'),
            weight=Decimal('320.50'),
        )
        second = Livestock.objects.create(
            name='Bull',
            price=Decimal('80000.00'),
            weight=Decimal('420.00'),
        )

        response = self.client.post(
            '/clients/orders/',
            data=json.dumps({
                'client_name': self.farm_client.client_id,
                'livestock_ids': [
                    first.livestock_id,
                    second.livestock_id,
                ],
            }),
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()['total_amount'], '200000.00')
        order = ClientOrder.objects.get(order_id=response.json()['order_id'])
        self.assertEqual(order.client_name, self.farm_client)
        self.assertEqual(order.total_amount, Decimal('200000.00'))
        self.assertEqual(order.status, 'pending')
        self.assertEqual(
            set(order.livestock.values_list('livestock_id', flat=True)),
            {first.livestock_id, second.livestock_id},
        )

    def test_unavailable_livestock_cannot_be_ordered(self):
        unavailable = Livestock.objects.create(
            name='Sold Bull',
            price=Decimal('180000.00'),
            weight=Decimal('420.00'),
            is_available=False,
        )

        response = self.client.post(
            '/clients/orders/',
            data=json.dumps({
                'client_name': self.farm_client.client_id,
                'livestock_ids': [unavailable.livestock_id],
            }),
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(ClientOrder.objects.count(), 0)

    def test_payment_can_be_linked_to_order(self):
        order = ClientOrder.objects.create(
            client_name=self.farm_client,
            total_amount=Decimal('150000.00'),
        )

        payment = Payment.objects.create(
            order=order,
            client_name=self.farm_client.name,
            phone_number=self.farm_client.phone_number,
            amount=order.total_amount,
        )

        self.assertEqual(payment.order, order)
        self.assertEqual(order.payments.get(), payment)