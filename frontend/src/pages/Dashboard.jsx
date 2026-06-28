import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeWeather, setActiveWeather] = useState(null);
  const [fetchingWeather, setFetchingWeather] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await apiRequest('/dashboard/');
        setLocations(data.favorite_locations || []);
      } catch (err) {
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboard();
    }
  }, [user]);

  const handleRemove = async (locationId) => {
    try {
      await apiRequest('/dashboard/remove/', {
        method: 'POST',
        body: JSON.stringify({ location_id: locationId })
      });
      setLocations(locations.filter(loc => loc.id !== locationId));
      
      if (activeWeather && locations.find(l => l.id === locationId)?.name === activeWeather.city) {
        setActiveWeather(null);
      }
    } catch (err) {
      setError(err.message || 'Failed to remove location');
    }
  };

  const handleViewWeather = async (cityName) => {
    setFetchingWeather(true);
    setError('');
    try {
      const data = await apiRequest(`/weather/search/?city=${encodeURIComponent(cityName)}`);
      setActiveWeather(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch live weather');
    } finally {
      setFetchingWeather(false);
    }
  };

  if (!user) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20 text-center px-4">
        <div className="bg-white/20 backdrop-blur-xl border border-white/40 rounded-3xl p-10 shadow-2xl max-w-md w-full">
          <h2 className="text-3xl font-black text-white mb-4 drop-shadow-md">Access Denied</h2>
          <p className="text-blue-50 font-medium">You must be logged in to view your dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full max-w-5xl mx-auto py-12 px-4 md:px-8 relative z-10">
      
      {/* Dashboard Header */}
      <div className="mb-12 border-b border-white/20 pb-8 text-center md:text-left">
        <h2 className="text-4xl md:text-5xl font-black text-white mb-3 drop-shadow-lg tracking-tight">Personal Dashboard</h2>
        <p className="text-blue-50 text-lg font-medium drop-shadow-sm">Manage your saved global weather locations.</p>
      </div>

      {error && (
        <div className="bg-red-500/80 backdrop-blur-md border border-red-300 text-white p-4 rounded-2xl mb-8 shadow-lg font-medium text-center">
          {error}
        </div>
      )}

      {/* Active Weather Display (Glass Card) */}
      {fetchingWeather && (
        <div className="mb-12 p-8 bg-white/10 backdrop-blur-md border border-white/30 rounded-3xl text-center shadow-lg">
          <p className="text-white animate-pulse font-bold text-xl drop-shadow-md">Fetching live weather data...</p>
        </div>
      )}

      {activeWeather && !fetchingWeather && (
        <div className="mb-12 max-w-2xl mx-auto bg-white/20 backdrop-blur-xl border border-white/40 rounded-3xl p-8 shadow-2xl text-white transform animate-fade-in-up">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-4xl font-black drop-shadow-md">{activeWeather.city}</h3>
              <p className="text-blue-100 text-sm font-bold tracking-widest uppercase mt-1">{activeWeather.country_code}</p>
            </div>
            <div className="text-7xl font-black drop-shadow-lg tracking-tighter">
              {Math.round(activeWeather.temperature)}&deg;
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between bg-black/10 rounded-2xl p-4 border border-white/10 shadow-inner">
            <span className="capitalize text-white font-semibold text-xl drop-shadow-sm">{activeWeather.description}</span>
            <img 
              src={`https://openweathermap.org/img/wn/${activeWeather.icon}@2x.png`} 
              alt={activeWeather.description}
              className="w-24 h-24 filter drop-shadow-xl"
            />
          </div>
        </div>
      )}

      {/* Locations Grid */}
      {loading ? (
        <div className="text-white text-center font-medium animate-pulse text-xl drop-shadow-md mt-10">
          Loading your saved locations...
        </div>
      ) : locations.length === 0 ? (
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-12 text-center shadow-lg max-w-2xl mx-auto">
          <p className="text-white text-xl font-bold drop-shadow-md mb-2">You haven't saved any locations yet.</p>
          <p className="text-blue-100 font-medium">Head over to the Home page to search and save cities!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {locations.map((loc) => (
            <div 
              key={loc.id} 
              className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 flex justify-between items-center hover:bg-white/20 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              <div 
                className="cursor-pointer group flex-1"
                onClick={() => handleViewWeather(loc.name)}
              >
                <h3 className="text-2xl font-bold text-white group-hover:text-blue-100 transition-colors drop-shadow-sm">{loc.name}</h3>
                <p className="text-xs font-bold text-blue-200 tracking-widest uppercase mb-3 mt-1">{loc.country_code}</p>
                <div className="text-sm text-blue-50 font-medium bg-black/10 inline-block px-3 py-1.5 rounded-lg shadow-inner">
                  Lat: {loc.latitude.toFixed(2)} | Lon: {loc.longitude.toFixed(2)}
                </div>
              </div>
              <button
                onClick={() => handleRemove(loc.id)}
                className="bg-red-500/80 hover:bg-red-500 text-white p-3 rounded-xl transition-all shadow-md transform hover:-translate-y-0.5 text-sm font-bold ml-4 border border-red-400/50"
                title="Remove location"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}