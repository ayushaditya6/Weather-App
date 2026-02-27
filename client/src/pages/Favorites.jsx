import { useState, useEffect } from 'react';
import { Heart, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWeather } from '../hooks/useWeather';
import WeatherCard from '../components/weather/WeatherCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import AIChat from '../components/ai/AIChat';

const Favorites = () => {
    const { user } = useAuth();
    const { cities, loading, fetchDashboard, removeCity, toggleFavorite } = useWeather();
    const [showAI, setShowAI] = useState(false);
    const [aiContext, setAiContext] = useState(null);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const favorites = cities.filter(c => c.isFavorite);
    const unit = user?.preferences?.unit || 'metric';

    const handleAskAI = (cityData) => {
        setAiContext(cityData);
        setShowAI(true);
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Heart className="w-6 h-6 text-pink-400 fill-current" />
                    Favorites
                </h1>
                <p className="text-white/40 text-sm mt-1">
                    {favorites.length === 0
                        ? 'Star any city to add it to favorites'
                        : `${favorites.length} favorite cit${favorites.length === 1 ? 'y' : 'ies'}`
                    }
                </p>
            </div>

            {loading ? (
                <LoadingSpinner />
            ) : favorites.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
                    <div className="text-7xl mb-6 animate-float">⭐</div>
                    <h3 className="text-xl font-semibold mb-2">No favorites yet</h3>
                    <p className="text-white/40 text-sm max-w-xs">
                        Go to your dashboard and click the star ⭐ on any city card to add it to favorites.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {favorites.map(city => (
                        <WeatherCard
                            key={city.cityId}
                            cityData={city}
                            unit={unit}
                            onRemove={removeCity}
                            onFavorite={toggleFavorite}
                            onAskAI={handleAskAI}
                        />
                    ))}
                </div>
            )}

            {showAI && (
                <div className="fixed bottom-6 right-6 z-50 w-[400px] max-w-[calc(100vw-3rem)] h-[600px] max-h-[calc(100vh-5rem)] glass-strong rounded-2xl shadow-2xl shadow-black/50 flex flex-col animate-slide-up border border-white/15">
                    <AIChat
                        initialContext={aiContext}
                        onClose={() => { setShowAI(false); setAiContext(null); }}
                    />
                </div>
            )}
        </div>
    );
};

export default Favorites;
