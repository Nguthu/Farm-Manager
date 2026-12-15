from django.urls import include, path
from clients import views
from rest_framework.routers import DefaultRouter


router = DefaultRouter()
router.register(r'clients', views.ClientViewSet, basename='client')
router.register(r'livestock', views.LivestockViewSet, basename='livestock')
router.register(r'orders', views.ClientOrderViewSet, basename='order')


urlpatterns = [
    path('auth/csrf/', views.auth_csrf, name='auth_csrf'),
    path('auth/session/', views.auth_session, name='auth_session'),
    path('auth/register/', views.auth_register, name='auth_register'),
    path('auth/login/', views.auth_login, name='auth_login'),
    path('auth/logout/', views.auth_logout, name='auth_logout'),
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
