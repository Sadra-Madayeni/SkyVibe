import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, submitting, success, error
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');
    setMessage('');

    try {
      const data = await apiRequest('/users/request-password-reset/', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setStatus('success');
      setMessage(data.detail);
    } catch (err) {
      setStatus('error');
      setMessage(err.message || 'Failed to send reset link.');
    }
  };

  if (status === 'success') {
    return (
      <div className="flex-1 flex items-center justify-center py-16 px-4">
        <div className="w-full max-w-md bg-white/20 backdrop-blur-xl border border-white/40 rounded-3xl p-10 shadow-2xl text-center">
          <div className="text-6xl mb-6 drop-shadow-md">📫</div>
          <h2 className="text-3xl font-black text-white mb-4 drop-shadow-md">Link Sent!</h2>
          <p className="text-blue-50 font-medium mb-6">{message}</p>
          <Link to="/login" className="inline-block w-full bg-white text-blue-600 hover:bg-blue-50 font-bold py-3.5 rounded-xl transition-all shadow-xl">
            Return to Log In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4">
      <div className="w-full max-w-md bg-white/20 backdrop-blur-xl border border-white/40 rounded-3xl p-10 shadow-2xl">
        <h2 className="text-3xl font-black text-center mb-6 text-white drop-shadow-md">Recover Password</h2>
        <p className="text-blue-50 text-center font-medium mb-8">Enter your email and we'll send you a secure link to reset your password.</p>

        {status === 'error' && (
          <div className="bg-red-500/80 backdrop-blur-md border border-red-300 text-white p-3 rounded-xl text-sm mb-6 text-center font-medium shadow-lg">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-blue-50 mb-2 drop-shadow-sm">Email Address</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:bg-white/20 focus:border-white transition-all shadow-inner"
            />
          </div>
          <button 
            type="submit"
            disabled={status === 'submitting'}
            className="w-full bg-white text-blue-600 hover:bg-blue-50 font-bold py-3.5 rounded-xl transition-transform transform hover:-translate-y-1 shadow-xl disabled:opacity-70 disabled:transform-none mt-4"
          >
            {status === 'submitting' ? 'Sending Link...' : 'Send Reset Link'}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <Link to="/login" className="text-sm text-blue-100 hover:text-white font-medium transition-colors">
            &larr; Back to Log In
          </Link>
        </div>
      </div>
    </div>
  );
}