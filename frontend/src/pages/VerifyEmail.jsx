import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiRequest } from '../services/api';

export default function VerifyEmail() {
  const { uid, token } = useParams();
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const verifyAccount = async () => {
      try {
        // Send the token to the Django backend
        await apiRequest(`/users/verify-email/${uid}/${token}/`, {
          method: 'POST',
        });
        setStatus('success');
      } catch (err) {
        setStatus('error');
        setErrorMessage(err.message || 'Verification failed. The link may be invalid or expired.');
      }
    };

    verifyAccount();
  }, [uid, token]);

  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4 relative z-10">
      <div className="w-full max-w-md bg-white/20 backdrop-blur-xl border border-white/40 rounded-3xl p-10 shadow-2xl text-center">
        
        {status === 'verifying' && (
          <div>
            <div className="text-6xl mb-6 animate-pulse drop-shadow-md">☁️</div>
            <h2 className="text-3xl font-black text-white mb-4 drop-shadow-md tracking-tight">Verifying...</h2>
            <p className="text-blue-50 font-medium">Please wait while we confirm your email address.</p>
          </div>
        )}

        {status === 'success' && (
          <div className="animate-fade-in-up">
            <div className="text-6xl mb-6 drop-shadow-md">✨</div>
            <h2 className="text-3xl font-black text-white mb-4 drop-shadow-md tracking-tight">Email Verified!</h2>
            <p className="text-blue-50 font-medium mb-8">Your account is now fully activated. You can log in to access your dashboard.</p>
            <Link 
              to="/login"
              className="inline-block w-full bg-white text-blue-600 hover:bg-blue-50 font-bold py-3.5 rounded-xl transition-transform transform hover:-translate-y-1 shadow-xl"
            >
              Go to Log In
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="animate-fade-in-up">
            <div className="text-6xl mb-6 drop-shadow-md">🌧️</div>
            <h2 className="text-3xl font-black text-white mb-4 drop-shadow-md tracking-tight">Verification Failed</h2>
            <div className="bg-red-500/80 backdrop-blur-md border border-red-300 text-white p-4 rounded-xl text-sm mb-6 text-center font-medium shadow-lg">
              {errorMessage}
            </div>
            <p className="text-blue-50 font-medium mb-8">Please try registering again or contact support.</p>
            <Link 
              to="/register"
              className="inline-block w-full bg-white/20 hover:bg-white/30 border border-white/50 text-white font-bold py-3.5 rounded-xl transition-all shadow-md"
            >
              Back to Sign Up
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}