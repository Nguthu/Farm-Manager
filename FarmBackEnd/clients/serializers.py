from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from .models import Client, ClientOrder, Livestock

class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = '__all__'


class LivestockSerializer(serializers.ModelSerializer):
    class Meta:
        model = Livestock
        fields = ['livestock_id', 'name', 'price', 'weight']


class ClientOrderSerializer(serializers.ModelSerializer):
    livestock = LivestockSerializer(many=True, read_only=True)
    livestock_ids = serializers.PrimaryKeyRelatedField(
        queryset=Livestock.objects.filter(is_available=True),
        many=True,
        write_only=True,
        allow_empty=False,
    )

    class Meta:
        model = ClientOrder
        fields = [
            'order_id',
            'client_name',
            'order_date',
            'total_amount',
            'status',
            'livestock',
            'livestock_ids',
        ]
        read_only_fields = ['order_id', 'order_date', 'total_amount', 'status']

    @transaction.atomic
    def create(self, validated_data):
        selected_livestock = validated_data.pop('livestock_ids')
        total_amount = sum(
            (livestock.price for livestock in selected_livestock),
            Decimal('0'),
        )
        order = ClientOrder.objects.create(
            total_amount=total_amount,
            **validated_data,
        )
        order.livestock.set(selected_livestock)
        return order