import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await register(username, email, password);
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="flex-1 flex items-center justify-center py-16 px-4">
        <div className="w-full max-w-md bg-white/20 backdrop-blur-xl border border-white/40 rounded-3xl p-10 shadow-2xl text-center">
          <div className="text-6xl mb-6 drop-shadow-md">✉️</div>
          <h2 className="text-3xl font-black text-white mb-4 drop-shadow-md">Check Your Email</h2>
          <p className="text-blue-50 font-medium mb-6">We've sent a verification link to {email}. Please verify your account before logging in.</p>
          <button 
            onClick={() => navigate('/login')} 
            className="w-full bg-white text-blue-600 hover:bg-blue-50 font-bold py-3.5 rounded-xl transition-transform transform hover:-translate-y-1 shadow-xl"
          >
            Go to Log In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4">
      <div className="w-full max-w-md bg-white/20 backdrop-blur-xl border border-white/40 rounded-3xl p-10 shadow-2xl">
        <h2 className="text-3xl font-black text-center mb-8 text-white drop-shadow-md">Create Account</h2>

        {error && (
          <div className="bg-red-500/80 backdrop-blur-md border border-red-300 text-white p-3 rounded-xl text-sm mb-6 text-center font-medium shadow-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-blue-50 mb-2 drop-shadow-sm">Username</label>
            <input 
              type="text" 
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-black/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:bg-white/20 focus:border-white transition-all shadow-inner"
            />
          </div>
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
          <div>
            <label className="block text-sm font-semibold text-blue-50 mb-2 drop-shadow-sm">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:bg-white/20 focus:border-white transition-all shadow-inner"
            />
          </div>
          <button 
            type="submit"
            disabled={submitting}
            className="w-full bg-white text-blue-600 hover:bg-blue-50 font-bold py-3.5 rounded-xl transition-transform transform hover:-translate-y-1 shadow-xl disabled:opacity-70 disabled:transform-none mt-4"
          >
            {submitting ? 'Creating profile...' : 'Register'}
          </button>
        </form>
      </div>
    </div>
  );
}