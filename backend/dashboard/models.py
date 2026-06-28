from django.db import models
from django.conf import settings
from weather.models import Location

class UserDashboard(models.Model):

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)

    favorite_locations = models.ManyToManyField(Location, related_name='favorited_by', blank=True)
    
    temperature_unit = models.CharField(max_length=1, choices=[('C', 'Celsius'), ('F', 'Fahrenheit')], default='C')

    def __str__(self):
        return f"{self.user.email} Dashboard"