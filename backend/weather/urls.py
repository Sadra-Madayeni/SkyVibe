from django.urls import path
from .views import search_weather

urlpatterns = [
    path('search/', search_weather, name='search-weather'),
]