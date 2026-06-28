from django.urls import path
from .views import (
    get_csrf_token, register_view, login_view, logout_view, 
    check_auth_view, verify_email_view, request_password_reset, reset_password_confirm
)

urlpatterns = [
    path('csrf/', get_csrf_token, name='csrf'),
    path('register/', register_view, name='register'),
    path('login/', login_view, name='login'),
    path('logout/', logout_view, name='logout'),
    path('check-auth/', check_auth_view, name='check-auth'),
    path('verify-email/<uidb64>/<token>/', verify_email_view, name='verify-email'),
    path('request-password-reset/', request_password_reset, name='request-password-reset'),
    path('reset-password/<uidb64>/<token>/', reset_password_confirm, name='reset-password-confirm'),
]