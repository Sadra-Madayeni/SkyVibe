import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_POST, require_GET
from weather.models import Location
from .models import UserDashboard

@require_GET
def get_dashboard_view(request):
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Authentication required'}, status=401)

    dashboard, created = UserDashboard.objects.get_or_create(user=request.user)
    
    locations = list(dashboard.favorite_locations.values(
        'id', 'name', 'country_code', 'latitude', 'longitude'
    ))
    
    return JsonResponse({
        'temperature_unit': dashboard.temperature_unit,
        'favorite_locations': locations
    })

@csrf_protect
@require_POST
def add_favorite_view(request):
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Authentication required'}, status=401)

    try:
        data = json.loads(request.body)
        name = data.get('name')
        country_code = data.get('country_code')
        latitude = data.get('latitude')
        longitude = data.get('longitude')

        if not all([name, country_code, latitude, longitude]):
            return JsonResponse({'error': 'Missing location details'}, status=400)

        location, _ = Location.objects.get_or_create(
            name=name,
            country_code=country_code,
            latitude=latitude,
            longitude=longitude
        )

        dashboard, _ = UserDashboard.objects.get_or_create(user=request.user)
        dashboard.favorite_locations.add(location)

        return JsonResponse({'detail': 'Location added to favorites', 'location_id': location.id})
    except Exception:
        return JsonResponse({'error': 'Invalid data format'}, status=400)

@csrf_protect
@require_POST
def remove_favorite_view(request):
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Authentication required'}, status=401)

    try:
        data = json.loads(request.body)
        location_id = data.get('location_id')

        if not location_id:
            return JsonResponse({'error': 'Location ID is required'}, status=400)

        dashboard, _ = UserDashboard.objects.get_or_create(user=request.user)
        
        if dashboard.favorite_locations.filter(id=location_id).exists():
            dashboard.favorite_locations.remove(location_id)
            return JsonResponse({'detail': 'Location removed from favorites'})
            
        return JsonResponse({'error': 'Location not found in favorites'}, status=44)
    except Exception:
        return JsonResponse({'error': 'Invalid data format'}, status=400)