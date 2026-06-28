import requests
from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.http import require_GET

@require_GET

def search_weather(request):

    city = request.GET.get('city')
    
    if not city:
        return JsonResponse({'error': 'City parameter is required'}, status=400)

    api_key = getattr(settings, 'OPENWEATHER_API_KEY', '')

    url = f"http://api.openweathermap.org/data/2.5/weather?q={city}&appid={api_key}&units=metric"

    try:
        response = requests.get(url)

        data = response.json()

        if response.status_code == 200:

            weather_data = {
                'city': data['name'],
                'country_code': data['sys']['country'],
                'temperature': data['main']['temp'],
                'description': data['weather'][0]['description'],
                'icon': data['weather'][0]['icon'],
                'latitude': data['coord']['lat'],
                'longitude': data['coord']['lon'],
            }
            
            return JsonResponse(weather_data)
        else:
            return JsonResponse({'error': data.get('message', 'City not found')}, status=response.status_code)

    except requests.RequestException:
        return JsonResponse({'error': 'External weather service unavailable'}, status=503)