import { useState, useCallback, useRef } from 'react';
import { weatherAPI, citiesAPI } from '../api';
import toast from 'react-hot-toast';

export const useWeather = () => {
    const [cities, setCities] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const searchTimer = useRef(null);

    const fetchDashboard = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await weatherAPI.dashboard();
            setCities(data.cities || []);
        } catch (err) {
            toast.error('Failed to load weather data');
        } finally {
            setLoading(false);
        }
    }, []);

    const searchCities = useCallback((query) => {
        if (searchTimer.current) clearTimeout(searchTimer.current);
        if (!query || query.trim().length < 2) {
            setSearchResults([]);
            return;
        }
        setSearching(true);
        searchTimer.current = setTimeout(async () => {
            try {
                const { data } = await weatherAPI.search(query);
                setSearchResults(data.cities || []);
            } catch {
                setSearchResults([]);
            } finally {
                setSearching(false);
            }
        }, 400);
    }, []);

    const addCity = useCallback(async (city) => {
        try {
            await citiesAPI.add(city);
            toast.success(`${city.name} added! 🎉`);
            await fetchDashboard();
            setSearchResults([]);
            return true;
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to add city');
            return false;
        }
    }, [fetchDashboard]);

    const removeCity = useCallback(async (cityId, cityName) => {
        try {
            await citiesAPI.remove(cityId);
            setCities(prev => prev.filter(c => c.cityId !== cityId));
            toast.success(`${cityName} removed`);
        } catch {
            toast.error('Failed to remove city');
        }
    }, []);

    const toggleFavorite = useCallback(async (cityId) => {
        try {
            const { data } = await citiesAPI.toggleFavorite(cityId);
            setCities(prev =>
                prev.map(c =>
                    c.cityId === cityId ? { ...c, isFavorite: data.city.isFavorite } : c
                ).sort((a, b) => b.isFavorite - a.isFavorite)
            );
            toast.success(data.message);
        } catch {
            toast.error('Failed to update favorite');
        }
    }, []);

    return {
        cities,
        loading,
        searchResults,
        searching,
        fetchDashboard,
        searchCities,
        addCity,
        removeCity,
        toggleFavorite,
        clearSearch: () => setSearchResults([]),
    };
};
