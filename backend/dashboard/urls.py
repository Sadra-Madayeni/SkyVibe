from django.urls import path
from .views import get_dashboard_view, add_favorite_view, remove_favorite_view

urlpatterns = [
    path('', get_dashboard_view, name='get-dashboard'),
    path('add/', add_favorite_view, name='add-favorite'),
    path('remove/', remove_favorite_view, name='remove-favorite'),
]