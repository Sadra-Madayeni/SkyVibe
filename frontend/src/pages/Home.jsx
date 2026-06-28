import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function Home() {
  const { user } = useAuth();
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!city.trim()) return;

    setLoading(true);
    setError('');
    setWeather(null);
    setSaveMessage('');

    try {
      const data = await apiRequest(`/weather/search/?city=${encodeURIComponent(city)}`);
      setWeather(data);
    } catch (err) {
      setError(err.message || 'City not found');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveLocation = async () => {
    if (!weather) return;
    try {
      await apiRequest('/dashboard/add/', {
        method: 'POST',
        body: JSON.stringify({
          name: weather.city,
          country_code: weather.country_code,
          latitude: weather.latitude,
          longitude: weather.longitude
        })
      });
      setSaveMessage('Location saved to your dashboard!');
    } catch (err) {
      setSaveMessage(err.message || 'Failed to save location');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden">
      
       <div className="relative z-10 text-center mb-12 w-full max-w-5xl mx-auto mt-10">
        
        {/* We use an inline-block wrapper so the text centers perfectly, and the cloud hangs off the left edge */}
        <div className="relative inline-block mb-6">
          <span className="absolute -left-16 md:-left-24 top-0 text-5xl md:text-7xl animate-drift-short drop-shadow-md pointer-events-none">
            ☁️
          </span>
          <h1 className="text-5xl md:text-7xl font-black text-white drop-shadow-lg tracking-tight m-0 relative z-10">
            Discover the Sky
          </h1>
        </div>

        <p className="text-blue-50 text-lg md:text-2xl max-w-2xl mx-auto font-medium drop-shadow-sm">
          Search global weather metrics dynamically and track your favorite locations in a beautiful, modern interface.
        </p>
      </div>

      <form onSubmit={handleSearch} className="relative z-10 w-full max-w-lg mx-auto flex gap-3 mb-12 px-4">
        <input 
          type="text"
          placeholder="Search for a city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="flex-1 bg-white/20 backdrop-blur-md border border-white/40 rounded-2xl px-6 py-4 text-white placeholder-blue-100 shadow-inner focus:outline-none focus:bg-white/30 focus:border-white transition-all text-lg font-medium"
        />
        <button 
          type="submit"
          className="bg-white text-blue-600 hover:bg-blue-50 font-bold px-8 py-4 rounded-2xl transition-transform transform hover:-translate-y-1 shadow-xl"
        >
          Search
        </button>
      </form>

      <div className="relative z-10 min-h-[250px] w-full px-4">
        {loading && (
          <div className="text-center text-white font-medium animate-pulse text-xl drop-shadow-md">
            Gathering atmospheric data...
          </div>
        )}

        {error && (
          <div className="max-w-md mx-auto bg-red-500/80 backdrop-blur-md border border-red-300 text-white rounded-2xl p-4 text-center font-medium shadow-lg">
            {error}
          </div>
        )}

        {weather && (
          <div className="max-w-md mx-auto bg-white/20 backdrop-blur-xl border border-white/40 rounded-3xl p-8 shadow-2xl text-white transform transition-all">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-4xl font-black drop-shadow-md">{weather.city}</h3>
                <p className="text-blue-100 text-sm font-bold tracking-widest uppercase mt-1">{weather.country_code}</p>
              </div>
              <div className="text-7xl font-black drop-shadow-lg tracking-tighter">
                {Math.round(weather.temperature)}&deg;
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between bg-black/10 rounded-2xl p-4 border border-white/10 shadow-inner">
              <span className="capitalize text-white font-semibold text-xl drop-shadow-sm">{weather.description}</span>
              <img 
                src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`} 
                alt={weather.description}
                className="w-24 h-24 filter drop-shadow-xl"
              />
            </div>

            <div className="mt-8 pt-6 border-t border-white/20 flex justify-between items-center">
              <div className="text-sm text-blue-100 font-medium bg-black/10 px-3 py-2 rounded-xl shadow-inner">
                Lat: {weather.latitude.toFixed(2)} | Lon: {weather.longitude.toFixed(2)}
              </div>
              {user ? (
                <button 
                  onClick={handleSaveLocation}
                  className="text-sm font-bold bg-white text-blue-600 hover:bg-blue-50 px-5 py-2.5 rounded-xl transition-transform transform hover:-translate-y-1 shadow-lg"
                >
                  Save Location
                </button>
              ) : (
                <span className="text-xs text-white font-bold bg-black/20 px-4 py-2.5 rounded-xl backdrop-blur-sm border border-white/10">
                  Log in to save
                </span>
              )}
            </div>
            {saveMessage && (
              <p className="text-sm font-bold text-center mt-5 text-emerald-300 drop-shadow-md">{saveMessage}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}