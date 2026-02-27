// Weather condition to emoji/icon mapping
export const getWeatherIcon = (weatherCode, isDay = true) => {
    if (!weatherCode) return '🌡️';

    const code = parseInt(weatherCode);

    if (code >= 200 && code < 300) return '⛈️'; // Thunderstorm
    if (code >= 300 && code < 400) return '🌦️'; // Drizzle
    if (code >= 500 && code < 600) {
        if (code === 511) return '🌨️'; // Freezing rain
        if (code >= 502) return '🌧️'; // Heavy rain
        return '🌦️';
    }
    if (code >= 600 && code < 700) return '❄️'; // Snow
    if (code >= 700 && code < 800) {
        if (code === 741) return '🌫️'; // Fog
        return '🌫️'; // Atmosphere
    }
    if (code === 800) return isDay ? '☀️' : '🌙'; // Clear
    if (code === 801) return isDay ? '🌤️' : '🌤️'; // Few clouds
    if (code === 802) return '⛅'; // Scattered clouds
    if (code >= 803) return '☁️'; // Overcast

    return '🌡️';
};

export const getWeatherGradient = (weatherCode) => {
    const code = parseInt(weatherCode || 0);

    if (code >= 200 && code < 300) return 'from-slate-700/40 to-purple-900/40'; // Thunder
    if (code >= 300 && code < 400) return 'from-slate-600/40 to-blue-900/40'; // Drizzle
    if (code >= 500 && code < 600) return 'from-blue-800/40 to-slate-700/40'; // Rain
    if (code >= 600 && code < 700) return 'from-blue-200/10 to-slate-500/40'; // Snow
    if (code >= 700 && code < 800) return 'from-gray-600/40 to-gray-700/40'; // Fog
    if (code === 800) return 'from-amber-500/20 to-orange-600/20'; // Clear
    if (code <= 802) return 'from-blue-500/10 to-sky-600/20'; // Partly cloudy
    if (code > 802) return 'from-slate-600/30 to-gray-700/30'; // Cloudy

    return 'from-primary-800/30 to-dark-800/30';
};

export const formatTemp = (temp, unit = 'metric') => {
    if (temp === undefined || temp === null) return '--';
    const rounded = Math.round(temp);
    return `${rounded}°${unit === 'metric' ? 'C' : 'F'}`;
};

export const formatWindSpeed = (speed, unit = 'metric') => {
    if (speed === undefined) return '--';
    return unit === 'metric' ? `${speed} m/s` : `${speed} mph`;
};

export const getAQILabel = (aqi) => {
    const labels = { 1: 'Good', 2: 'Fair', 3: 'Moderate', 4: 'Poor', 5: 'Very Poor' };
    const colors = {
        1: 'text-green-400',
        2: 'text-lime-400',
        3: 'text-yellow-400',
        4: 'text-orange-400',
        5: 'text-red-400',
    };
    return { label: labels[aqi] || 'Unknown', color: colors[aqi] || 'text-white' };
};

export const getUVLabel = (uvi) => {
    if (uvi <= 2) return { label: 'Low', color: 'text-green-400' };
    if (uvi <= 5) return { label: 'Moderate', color: 'text-yellow-400' };
    if (uvi <= 7) return { label: 'High', color: 'text-orange-400' };
    if (uvi <= 10) return { label: 'Very High', color: 'text-red-400' };
    return { label: 'Extreme', color: 'text-purple-400' };
};

export const getWindDirection = (deg) => {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
};

export const formatTime = (timestamp, timezone = 0) => {
    const date = new Date((timestamp + timezone) * 1000);
    return date.toUTCString().slice(17, 22);
};

export const getCountryFlag = (countryCode) => {
    if (!countryCode) return '';
    try {
        return countryCode
            .toUpperCase()
            .split('')
            .map(c => String.fromCodePoint(c.charCodeAt(0) + 127397))
            .join('');
    } catch {
        return '';
    }
};
