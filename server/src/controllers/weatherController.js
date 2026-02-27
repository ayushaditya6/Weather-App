const axios = require('axios');
const City = require('../models/City');

const WEATHER_BASE = 'https://api.openweathermap.org/data/2.5';
const GEO_BASE = 'https://api.openweathermap.org/geo/1.0';
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

const buildWeatherUrl = (endpoint, params) => {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    const base = `${WEATHER_BASE}/${endpoint}`;
    const query = new URLSearchParams({ ...params, appid: apiKey }).toString();
    return `${base}?${query}`;
};

// @desc    Search cities by name
// @route   GET /api/weather/search?q=cityname
// @access  Private
const searchCities = async (req, res, next) => {
    try {
        const { q } = req.query;
        if (!q || q.trim().length < 2) {
            return res.status(400).json({ error: 'Query must be at least 2 characters' });
        }

        const apiKey = process.env.OPENWEATHER_API_KEY;
        const url = `${GEO_BASE}/direct?q=${encodeURIComponent(q)}&limit=5&appid=${apiKey}`;
        const { data } = await axios.get(url);

        const cities = data.map((c) => ({
            name: c.name,
            country: c.country,
            state: c.state,
            lat: c.lat,
            lon: c.lon,
        }));

        res.json({ cities });
    } catch (error) {
        if (error.response?.status === 401) {
            return res.status(500).json({ error: 'Invalid Weather API key' });
        }
        next(error);
    }
};

// @desc    Get current weather for a city
// @route   GET /api/weather/current?lat=&lon=&unit=metric
// @access  Private
const getCurrentWeather = async (req, res, next) => {
    try {
        const { lat, lon, units = 'metric' } = req.query;
        if (!lat || !lon) {
            return res.status(400).json({ error: 'lat and lon are required' });
        }

        const url = buildWeatherUrl('weather', { lat, lon, units });
        const { data } = await axios.get(url);

        res.json({ weather: data });
    } catch (error) {
        if (error.response?.status === 401) {
            return res.status(500).json({ error: 'Invalid Weather API key' });
        }
        next(error);
    }
};

// @desc    Get 5-day forecast
// @route   GET /api/weather/forecast?lat=&lon=&unit=metric
// @access  Private
const getForecast = async (req, res, next) => {
    try {
        const { lat, lon, units = 'metric' } = req.query;
        if (!lat || !lon) {
            return res.status(400).json({ error: 'lat and lon are required' });
        }

        const url = buildWeatherUrl('forecast', { lat, lon, units, cnt: 40 });
        const { data } = await axios.get(url);

        res.json({ forecast: data });
    } catch (error) {
        next(error);
    }
};

// @desc    Get weather for all user's cities (batch)
// @route   GET /api/weather/dashboard
// @access  Private
const getDashboardWeather = async (req, res, next) => {
    try {
        const unitPref = req.user.preferences?.unit || 'metric';
        const cities = await City.find({ user: req.user._id });

        if (!cities.length) {
            return res.json({ cities: [] });
        }

        const now = Date.now();
        const weatherPromises = cities.map(async (city) => {
            // Use cache if fresh
            if (
                city.lastWeather &&
                city.lastWeatherFetch &&
                now - new Date(city.lastWeatherFetch).getTime() < CACHE_TTL
            ) {
                return { city, weather: city.lastWeather, fromCache: true };
            }

            try {
                const url = buildWeatherUrl('weather', {
                    lat: city.lat,
                    lon: city.lon,
                    units: unitPref,
                });
                const { data } = await axios.get(url);

                // Update cache
                await City.findByIdAndUpdate(city._id, {
                    lastWeather: data,
                    lastWeatherFetch: new Date(),
                });

                return { city, weather: data, fromCache: false };
            } catch {
                return { city, weather: city.lastWeather, fromCache: true, error: true };
            }
        });

        const results = await Promise.all(weatherPromises);

        const response = results.map(({ city, weather }) => ({
            cityId: city._id,
            name: city.name,
            country: city.country,
            countryCode: city.countryCode,
            lat: city.lat,
            lon: city.lon,
            isFavorite: city.isFavorite,
            addedAt: city.addedAt,
            weather,
        }));

        res.json({ cities: response });
    } catch (error) {
        next(error);
    }
};

module.exports = { searchCities, getCurrentWeather, getForecast, getDashboardWeather };
