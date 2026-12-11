from django.contrib import admin
from .models import Client, ClientOrder, Payment

# Register your models here.
admin.site.register(Client)
admin.site.register(ClientOrder)
admin.site.register(Payment)