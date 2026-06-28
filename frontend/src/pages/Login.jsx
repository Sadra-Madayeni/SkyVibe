import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid login credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4">
      <div className="w-full max-w-md bg-white/20 backdrop-blur-xl border border-white/40 rounded-3xl p-10 shadow-2xl">
        <h2 className="text-3xl font-black text-center mb-8 text-white drop-shadow-md">Welcome Back</h2>
        
        {error && (
          <div className="bg-red-500/80 backdrop-blur-md border border-red-300 text-white p-3 rounded-xl text-sm mb-6 text-center font-medium shadow-lg">
            {error}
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

          <div className="text-center mt-2">
            <Link to="/forgot-password" className="text-sm font-medium text-blue-100 hover:text-white transition-colors">
              Forgot password?
            </Link>
          </div>

          <button 
            type="submit"
            disabled={submitting}
            className="w-full bg-white text-blue-600 hover:bg-blue-50 font-bold py-3.5 rounded-xl transition-transform transform hover:-translate-y-1 shadow-xl disabled:opacity-70 disabled:transform-none mt-4"
          >
            {submitting ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}