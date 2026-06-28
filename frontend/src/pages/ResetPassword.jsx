import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiRequest } from '../services/api';

export default function ResetPassword() {
  const { uid, token } = useParams();
  const [newPassword, setNewPassword] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');
    setMessage('');

    try {
      await apiRequest(`/users/reset-password/${uid}/${token}/`, {
        method: 'POST',
        body: JSON.stringify({ new_password: newPassword }),
      });
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setMessage(err.message || 'Failed to reset password. Link may be expired.');
    }
  };

  if (status === 'success') {
    return (
      <div className="flex-1 flex items-center justify-center py-16 px-4">
        <div className="w-full max-w-md bg-white/20 backdrop-blur-xl border border-white/40 rounded-3xl p-10 shadow-2xl text-center">
          <div className="text-6xl mb-6 drop-shadow-md">🔐</div>
          <h2 className="text-3xl font-black text-white mb-4 drop-shadow-md">Password Reset!</h2>
          <p className="text-blue-50 font-medium mb-6">Your password has been successfully updated.</p>
          <Link to="/login" className="inline-block w-full bg-white text-blue-600 hover:bg-blue-50 font-bold py-3.5 rounded-xl transition-all shadow-xl">
            Log In Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4">
      <div className="w-full max-w-md bg-white/20 backdrop-blur-xl border border-white/40 rounded-3xl p-10 shadow-2xl">
        <h2 className="text-3xl font-black text-center mb-8 text-white drop-shadow-md">Set New Password</h2>

        {status === 'error' && (
          <div className="bg-red-500/80 backdrop-blur-md border border-red-300 text-white p-3 rounded-xl text-sm mb-6 text-center font-medium shadow-lg">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-blue-50 mb-2 drop-shadow-sm">New Password</label>
            <input 
              type="password" 
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-black/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:bg-white/20 focus:border-white transition-all shadow-inner"
            />
          </div>
          <button 
            type="submit"
            disabled={status === 'submitting'}
            className="w-full bg-white text-blue-600 hover:bg-blue-50 font-bold py-3.5 rounded-xl transition-transform transform hover:-translate-y-1 shadow-xl disabled:opacity-70 disabled:transform-none mt-4"
          >
            {status === 'submitting' ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}