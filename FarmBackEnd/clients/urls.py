from django.urls import include, path
from clients import views
from rest_framework.routers import DefaultRouter


router = DefaultRouter()
router.register(r'clients', views.ClientViewSet, basename='client')


urlpatterns = [
    path('login/', views.client_login, name='client_login'),
    path('register/', views.client_register, name='client_register'),
    path('dashboard/', views.client_dashboard, name='client_dashboard'),
    path('logout/', views.client_logout, name='client_logout'),
    path('add/', views.add_client, name='add_client'),
    path('edit/<int:client_id>/', views.edit_client, name='edit_client'),
    path('delete/<int:client_id>/', views.delete_client, name='delete_client'),
    path('', include(router.urls)),
    path('make_payment/', views.make_payment, name='make_payment'),
]
