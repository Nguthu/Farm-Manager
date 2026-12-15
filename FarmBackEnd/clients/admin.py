from django.contrib import admin
from .models import Client, ClientOrder, Livestock, Payment

# Register your models here.
admin.site.register(Client)
admin.site.register(ClientOrder)
admin.site.register(Livestock)
admin.site.register(Payment)