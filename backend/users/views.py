import json
from django.contrib.auth import authenticate, login, logout
from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie, csrf_protect
from django.views.decorators.http import require_POST, require_GET
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.contrib.auth.tokens import default_token_generator

User = get_user_model()

@ensure_csrf_cookie
@require_GET
def get_csrf_token(request):
    return JsonResponse({'detail': 'CSRF cookie set'})


@require_POST
def logout_view(request):
    logout(request)
    return JsonResponse({'detail': 'Logged out successfully'})

@csrf_protect
@require_POST
def register_view(request):
    try:
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        username = data.get('username')

        if not email or not password or not username:
            return JsonResponse({'error': 'All fields are required'}, status=400)

        if User.objects.filter(email=email).exists():
            return JsonResponse({'error': 'Email already registered'}, status=400)

        user = User.objects.create_user(username=username, email=email, password=password)

        # Generate secure token and UID
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)
        
        # This link points to your React frontend, which will then call our verification API
        verification_link = f"http://localhost:5173/verify-email/{uid}/{token}/"
        
        send_mail(
            'Welcome to SkyVibe! Verify your email',
            f'Hello {user.username},\n\nPlease click the link below to verify your email address:\n{verification_link}\n\nThanks,\nThe SkyVibe Team',
            'noreply@skyvibe.com',
            [user.email],
            fail_silently=False,
        )

        return JsonResponse({'detail': 'User registered successfully. Please check your email to verify.'}, status=201)
        
    except Exception as e:
        # This prints the EXACT error to your Docker terminal in bright red
        print(f"CRITICAL REGISTRATION ERROR: {str(e)}", flush=True)
        return JsonResponse({'error': f'Registration failed: {str(e)}'}, status=500)

@require_POST
def verify_email_view(request, uidb64, token):
    try:
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=uid)
        
        if default_token_generator.check_token(user, token):
            user.is_email_verified = True
            user.save()
            return JsonResponse({'detail': 'Email verified successfully'})
        else:
            return JsonResponse({'error': 'Verification link is invalid or has expired'}, status=400)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        return JsonResponse({'error': 'Invalid verification request'}, status=400)

@csrf_protect
@require_POST
def login_view(request):
    try:
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')

        user = authenticate(request, username=email, password=password)
        if user is not None:
            if not user.is_email_verified:
                return JsonResponse({'error': 'Please verify your email before logging in.'}, status=403)
            
            login(request, user)
            return JsonResponse({'detail': 'Logged in successfully'})
        else:
            return JsonResponse({'error': 'Invalid credentials'}, status=401)
    except Exception:
        return JsonResponse({'error': 'Invalid data format'}, status=400)

@require_GET
def check_auth_view(request):
    if request.user.is_authenticated:
        return JsonResponse({
            'isAuthenticated': True,
            'user': {
                'email': request.user.email,
                'username': request.user.username,
                'is_verified': request.user.is_email_verified
            }
        })
    return JsonResponse({'isAuthenticated': False}, status=401)


@require_POST
def request_password_reset(request):
    try:
        data = json.loads(request.body)
        email = data.get('email')

        if not email:
            return JsonResponse({'error': 'Email is required'}, status=400)

        # We use .filter().first() so we don't throw an error if the email doesn't exist
        # Security Note: We always return a success message even if the email isn't in our DB.
        # This prevents attackers from "guessing" which emails are registered.
        user = User.objects.filter(email=email).first()
        
        if user:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            reset_link = f"http://localhost:5173/reset-password/{uid}/{token}/"
            
            send_mail(
                'Reset Your SkyVibe Password',
                f'Hello {user.username},\n\nYou requested a password reset. Click the link below to set a new password:\n{reset_link}\n\nIf you did not request this, please ignore this email.\n\nThanks,\nThe SkyVibe Team',
                'noreply@skyvibe.com',
                [user.email],
                fail_silently=False,
            )

        return JsonResponse({'detail': 'If an account with that email exists, a reset link has been sent.'})
    except Exception:
        return JsonResponse({'error': 'Invalid request format'}, status=400)

@require_POST
def reset_password_confirm(request, uidb64, token):
    try:
        data = json.loads(request.body)
        new_password = data.get('new_password')

        if not new_password:
            return JsonResponse({'error': 'New password is required'}, status=400)

        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=uid)

        if default_token_generator.check_token(user, token):
            user.set_password(new_password)
            user.save()
            return JsonResponse({'detail': 'Password has been reset successfully.'})
        else:
            return JsonResponse({'error': 'The reset link is invalid or has expired.'}, status=400)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        return JsonResponse({'error': 'Invalid reset link'}, status=400)