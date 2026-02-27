import { useState, useEffect, useCallback } from 'react';
import { Plus, RefreshCw, CloudOff, Sparkles, BarChart3, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWeather } from '../hooks/useWeather';
import WeatherCard from '../components/weather/WeatherCard';
import CitySearch from '../components/dashboard/CitySearch';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import AIChat from '../components/ai/AIChat';

const Dashboard = () => {
    const { user } = useAuth();
    const {
        cities, loading, searchResults, searching,
        fetchDashboard, searchCities, addCity, removeCity, toggleFavorite, clearSearch
    } = useWeather();

    const [showSearch, setShowSearch] = useState(false);
    const [showAI, setShowAI] = useState(false);
    const [aiContext, setAiContext] = useState(null);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchDashboard();
        setRefreshing(false);
    };

    const handleAskAI = (cityData) => {
        setAiContext(cityData);
        setShowAI(true);
    };

    const handleAddCity = async (city) => {
        const success = await addCity(city);
        if (success) setShowSearch(false);
    };

    const favorites = cities.filter(c => c.isFavorite);
    const nonFavorites = cities.filter(c => !c.isFavorite);

    const unit = user?.preferences?.unit || 'metric';

    // Stats
    const avgTemp = cities.length > 0
        ? Math.round(cities.reduce((sum, c) => sum + (c.weather?.main?.temp || 0), 0) / cities.filter(c => c.weather).length)
        : null;

    return (
        <div className="space-y-6">
            {/* Page header */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold">
                        Good {getGreeting()},{' '}
                        <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
                    </h1>
                    <p className="text-white/40 text-sm mt-1">
                        {cities.length === 0
                            ? 'Add your first city to get started'
                            : `Tracking ${cities.length} cit${cities.length === 1 ? 'y' : 'ies'} · ${favorites.length} favorite${favorites.length !== 1 ? 's' : ''}`
                        }
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        id="refresh-btn"
                        onClick={handleRefresh}
                        disabled={refreshing}
                        className="btn-ghost p-2.5"
                        title="Refresh weather data"
                    >
                        <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                    </button>
                    <button
                        id="add-city-btn"
                        onClick={() => setShowSearch(p => !p)}
                        className="btn-primary flex items-center gap-2 text-sm"
                    >
                        <Plus className="w-4 h-4" />
                        Add City
                    </button>
                </div>
            </div>

            {/* Stats bar */}
            {cities.length > 0 && (
                <div className="grid grid-cols-3 gap-3 animate-fade-in">
                    {[
                        { icon: BarChart3, label: 'Cities Tracked', value: cities.length, color: 'text-primary-400' },
                        { icon: Heart, label: 'Favorites', value: favorites.length, color: 'text-pink-400' },
                        { icon: Sparkles, label: `Avg Temp (${unit === 'metric' ? '°C' : '°F'})`, value: avgTemp !== null ? `${avgTemp}°` : '--', color: 'text-amber-400' },
                    ].map(({ icon: Icon, label, value, color }) => (
                        <div key={label} className="glass rounded-xl p-3 flex items-center gap-3">
                            <Icon className={`w-5 h-5 ${color} shrink-0`} />
                            <div>
                                <p className="text-lg font-semibold">{value}</p>
                                <p className="text-xs text-white/40">{label}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* City search */}
            {showSearch && (
                <CitySearch
                    onSearch={searchCities}
                    onAdd={handleAddCity}
                    searchResults={searchResults}
                    searching={searching}
                    onClose={() => { setShowSearch(false); clearSearch(); }}
                />
            )}

            {/* Content */}
            {loading ? (
                <LoadingSpinner text="Fetching weather data..." />
            ) : cities.length === 0 ? (
                <EmptyState onAdd={() => setShowSearch(true)} />
            ) : (
                <div className="space-y-6">
                    {/* Favorites section */}
                    {favorites.length > 0 && (
                        <div>
                            <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <Heart className="w-4 h-4 text-pink-400 fill-current" />
                                Favorites
                            </h2>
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
                        </div>
                    )}

                    {/* All cities */}
                    {nonFavorites.length > 0 && (
                        <div>
                            {favorites.length > 0 && (
                                <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">
                                    All Cities
                                </h2>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                                {nonFavorites.map(city => (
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
                        </div>
                    )}
                </div>
            )}

            {/* Floating AI chat panel */}
            {showAI && (
                <div className="fixed bottom-6 right-6 z-50 w-[400px] max-w-[calc(100vw-3rem)] h-[600px] max-h-[calc(100vh-5rem)] glass-strong rounded-2xl shadow-2xl shadow-black/50 flex flex-col animate-slide-up border border-white/15">
                    <AIChat
                        initialContext={aiContext}
                        onClose={() => { setShowAI(false); setAiContext(null); }}
                    />
                </div>
            )}

            {/* Floating AI button */}
            {!showAI && (
                <button
                    id="floating-ai-btn"
                    onClick={() => setShowAI(true)}
                    className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-600 to-purple-600 hover:from-primary-500 hover:to-purple-500 shadow-lg shadow-primary-500/30 flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                    title="Open AI Assistant"
                >
                    <Sparkles className="w-6 h-6 text-white" />
                </button>
            )}
        </div>
    );
};

const EmptyState = ({ onAdd }) => (
    <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
        <div className="text-7xl mb-6 animate-float">🌍</div>
        <h3 className="text-xl font-semibold mb-2">No cities yet</h3>
        <p className="text-white/40 text-sm max-w-xs mb-6">
            Add your first city to start tracking real-time weather data on your personalized dashboard.
        </p>
        <button id="empty-add-city-btn" onClick={onAdd} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Your First City
        </button>
    </div>
);

const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
};

export default Dashboard;
