import { useState } from 'react';
import { Star, Trash2, Wind, Droplets, Eye, Thermometer, Bot } from 'lucide-react';
import {
    getWeatherIcon, getWeatherGradient, formatTemp,
    formatWindSpeed, getCountryFlag
} from '../../utils/weather';
import WeatherDetail from '../dashboard/WeatherDetail';

const WeatherCard = ({ cityData, unit, onRemove, onFavorite, onAskAI }) => {
    const { cityId, name, country, countryCode, lat, lon, isFavorite, weather } = cityData;
    const [showDetail, setShowDetail] = useState(false);

    if (!weather) {
        return (
            <div className="card-hover min-h-[200px] flex items-center justify-center">
                <p className="text-white/30 text-sm">Weather data unavailable</p>
            </div>
        );
    }

    const code = weather.weather?.[0]?.id;
    const isDay = weather.dt > weather.sys?.sunrise && weather.dt < weather.sys?.sunset;
    const icon = getWeatherIcon(code, isDay);
    const gradient = getWeatherGradient(code);
    const flag = getCountryFlag(countryCode || country);
    const description = weather.weather?.[0]?.description || '';

    return (
        <>
            <div
                className={`relative rounded-2xl overflow-hidden border border-white/10 transition-all duration-300 
          hover:border-white/20 hover:shadow-lg hover:shadow-black/30 hover:-translate-y-0.5 group cursor-pointer
          bg-gradient-to-br ${gradient} backdrop-blur-md`}
                onClick={() => setShowDetail(true)}
            >
                {/* Favorite badge */}
                {isFavorite && (
                    <div className="absolute top-3 left-3 z-10">
                        <span className="badge-yellow text-xs">⭐ Favorite</span>
                    </div>
                )}

                {/* Action buttons */}
                <div className="absolute top-3 right-3 z-10 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        id={`ai-btn-${cityId}`}
                        onClick={(e) => { e.stopPropagation(); onAskAI(cityData); }}
                        className="p-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/40 text-purple-300 transition-colors border border-purple-500/30"
                        title="Ask AI about this city"
                    >
                        <Bot className="w-3.5 h-3.5" />
                    </button>
                    <button
                        id={`fav-btn-${cityId}`}
                        onClick={(e) => { e.stopPropagation(); onFavorite(cityId); }}
                        className={`p-1.5 rounded-lg transition-colors border
              ${isFavorite
                                ? 'bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 border-yellow-500/30'
                                : 'bg-white/5 hover:bg-white/10 text-white/40 hover:text-yellow-400 border-white/10'
                            }`}
                        title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    >
                        <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
                    </button>
                    <button
                        id={`remove-btn-${cityId}`}
                        onClick={(e) => { e.stopPropagation(); onRemove(cityId, name); }}
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/30 text-red-400 transition-colors border border-red-500/20"
                        title="Remove city"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>

                <div className="p-5">
                    {/* City name & temp */}
                    <div className="flex items-start justify-between mb-4">
                        <div>
                            <h3 className="font-semibold text-lg leading-tight">{name}</h3>
                            <p className="text-white/50 text-sm">{flag} {country}</p>
                        </div>
                        <div className="text-right">
                            <div className="text-4xl font-light">{icon}</div>
                        </div>
                    </div>

                    {/* Temperature */}
                    <div className="mb-4">
                        <div className="text-5xl font-thin tracking-tighter">
                            {formatTemp(weather.main?.temp, unit)}
                        </div>
                        <p className="text-white/50 text-sm capitalize mt-1">{description}</p>
                        <p className="text-white/30 text-xs mt-0.5">
                            Feels like {formatTemp(weather.main?.feels_like, unit)}
                        </p>
                    </div>

                    {/* Stats row */}
                    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10">
                        <div className="flex flex-col items-center gap-1">
                            <Droplets className="w-3.5 h-3.5 text-blue-400" />
                            <span className="text-xs text-white/50">{weather.main?.humidity}%</span>
                            <span className="text-xs text-white/30">Humidity</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <Wind className="w-3.5 h-3.5 text-teal-400" />
                            <span className="text-xs text-white/50">{formatWindSpeed(weather.wind?.speed, unit)}</span>
                            <span className="text-xs text-white/30">Wind</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <Eye className="w-3.5 h-3.5 text-purple-400" />
                            <span className="text-xs text-white/50">{Math.round((weather.visibility || 0) / 1000)}km</span>
                            <span className="text-xs text-white/30">Visibility</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Detail modal */}
            {showDetail && (
                <WeatherDetail
                    cityData={cityData}
                    unit={unit}
                    onClose={() => setShowDetail(false)}
                    onAskAI={onAskAI}
                />
            )}
        </>
    );
};

export default WeatherCard;
