import { useState, useEffect } from 'react';
import { X, Wind, Droplets, Eye, Thermometer, Gauge, Sunrise, Sunset, Bot, Loader2 } from 'lucide-react';
import { weatherAPI } from '../../api';
import { aiAPI } from '../../api';
import {
    getWeatherIcon, getWeatherGradient, formatTemp,
    formatWindSpeed, formatTime, getCountryFlag, getWeatherIcon as getIcon
} from '../../utils/weather';
import { useNavigate } from 'react-router-dom';

const WeatherDetail = ({ cityData, unit, onClose, onAskAI }) => {
    const { name, country, countryCode, lat, lon, isFavorite, weather } = cityData;
    const [forecast, setForecast] = useState(null);
    const [loadingForecast, setLoadingForecast] = useState(true);
    const [insights, setInsights] = useState(null);
    const [loadingInsights, setLoadingInsights] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchForecast = async () => {
            try {
                const { data } = await weatherAPI.forecast(lat, lon, unit);
                // Group by day
                const days = {};
                data.forecast.list.forEach(item => {
                    const date = new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                    if (!days[date]) days[date] = [];
                    days[date].push(item);
                });
                setForecast(Object.entries(days).slice(0, 5));
            } catch {
                // ignore
            } finally {
                setLoadingForecast(false);
            }
        };
        fetchForecast();
    }, [lat, lon, unit]);

    const fetchInsights = async () => {
        setLoadingInsights(true);
        try {
            const { data } = await aiAPI.insights(name, weather);
            setInsights(data.insights);
        } catch {
            setInsights('AI insights unavailable. Please configure your OpenAI API key.');
        } finally {
            setLoadingInsights(false);
        }
    };

    const code = weather?.weather?.[0]?.id;
    const gradient = getWeatherGradient(code);
    const flag = getCountryFlag(countryCode || country);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
            onClick={onClose}
        >
            <div
                className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-dark-900 border border-white/15 shadow-2xl animate-slide-up`}
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className={`relative p-6 bg-gradient-to-br ${gradient} border-b border-white/10`}>
                    <button
                        id="close-detail-btn"
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 rounded-xl hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <div className="flex items-start justify-between">
                        <div>
                            <h2 className="text-2xl font-bold">{name}</h2>
                            <p className="text-white/50 text-sm">{flag} {country}</p>
                            {isFavorite && <span className="badge-yellow mt-1 inline-flex">⭐ Favorite</span>}
                        </div>
                        <div className="text-6xl">{getWeatherIcon(code, true)}</div>
                    </div>

                    <div className="mt-4">
                        <div className="text-6xl font-thin">{formatTemp(weather?.main?.temp, unit)}</div>
                        <p className="text-white/60 capitalize mt-1">{weather?.weather?.[0]?.description}</p>
                        <p className="text-white/40 text-sm">Feels like {formatTemp(weather?.main?.feels_like, unit)}</p>
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    {/* Stats grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                            { icon: Droplets, label: 'Humidity', value: `${weather?.main?.humidity}%`, color: 'text-blue-400' },
                            { icon: Wind, label: 'Wind', value: formatWindSpeed(weather?.wind?.speed, unit), color: 'text-teal-400' },
                            { icon: Eye, label: 'Visibility', value: `${Math.round((weather?.visibility || 0) / 1000)} km`, color: 'text-purple-400' },
                            { icon: Gauge, label: 'Pressure', value: `${weather?.main?.pressure} hPa`, color: 'text-orange-400' },
                            { icon: Thermometer, label: 'High', value: formatTemp(weather?.main?.temp_max, unit), color: 'text-red-400' },
                            { icon: Thermometer, label: 'Low', value: formatTemp(weather?.main?.temp_min, unit), color: 'text-cyan-400' },
                            { icon: Sunrise, label: 'Sunrise', value: formatTime(weather?.sys?.sunrise, weather?.timezone), color: 'text-amber-400' },
                            { icon: Sunset, label: 'Sunset', value: formatTime(weather?.sys?.sunset, weather?.timezone), color: 'text-orange-500' },
                        ].map(({ icon: Icon, label, value, color }) => (
                            <div key={label} className="glass rounded-xl p-3 text-center">
                                <Icon className={`w-4 h-4 ${color} mx-auto mb-1.5`} />
                                <p className="text-sm font-medium">{value}</p>
                                <p className="text-xs text-white/30">{label}</p>
                            </div>
                        ))}
                    </div>

                    {/* 5-Day Forecast */}
                    <div>
                        <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">5-Day Forecast</h3>
                        {loadingForecast ? (
                            <div className="flex items-center justify-center py-6">
                                <Loader2 className="w-5 h-5 text-primary-400 animate-spin" />
                            </div>
                        ) : forecast ? (
                            <div className="space-y-2">
                                {forecast.map(([date, items]) => {
                                    const noon = items.find(i => new Date(i.dt * 1000).getHours() >= 11 && new Date(i.dt * 1000).getHours() <= 14) || items[Math.floor(items.length / 2)];
                                    const maxTemp = Math.max(...items.map(i => i.main.temp_max));
                                    const minTemp = Math.min(...items.map(i => i.main.temp_min));
                                    return (
                                        <div key={date} className="glass rounded-xl px-4 py-3 flex items-center justify-between">
                                            <span className="text-sm text-white/60 w-28">{date}</span>
                                            <span className="text-xl">{getWeatherIcon(noon.weather[0].id, true)}</span>
                                            <span className="text-sm text-white/50 capitalize hidden sm:block">{noon.weather[0].description}</span>
                                            <div className="flex items-center gap-2 text-sm">
                                                <span className="text-red-400">{formatTemp(maxTemp, unit)}</span>
                                                <span className="text-white/20">/</span>
                                                <span className="text-blue-400">{formatTemp(minTemp, unit)}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="text-white/30 text-sm text-center py-4">Forecast unavailable</p>
                        )}
                    </div>

                    {/* AI Insights */}
                    <div className="glass rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">AI Insights</h3>
                            {!insights && (
                                <button
                                    id="get-insights-btn"
                                    onClick={fetchInsights}
                                    disabled={loadingInsights}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 text-xs font-medium transition-all border border-purple-500/30 disabled:opacity-50"
                                >
                                    {loadingInsights ? <Loader2 className="w-3 h-3 animate-spin" /> : <Bot className="w-3 h-3" />}
                                    {loadingInsights ? 'Analyzing...' : 'Get AI Insights'}
                                </button>
                            )}
                        </div>
                        {insights ? (
                            <div className="text-sm text-white/70 leading-relaxed whitespace-pre-wrap">{insights}</div>
                        ) : (
                            <p className="text-white/30 text-xs">
                                Click "Get AI Insights" for personalized weather recommendations powered by AI.
                            </p>
                        )}
                    </div>

                    {/* Ask AI button */}
                    <button
                        id="open-ai-chat-btn"
                        onClick={() => { onClose(); onAskAI(cityData); }}
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-primary-600/30 to-purple-600/30 hover:from-primary-600/50 hover:to-purple-600/50 border border-white/10 hover:border-white/20 transition-all text-sm font-medium"
                    >
                        <Bot className="w-4 h-4 text-primary-400" />
                        Chat with Nimbus AI about {name}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WeatherDetail;
