import { useState, useRef, useEffect } from 'react';
import { Search, Plus, Loader2, X, MapPin } from 'lucide-react';
import { getCountryFlag } from '../../utils/weather';

const CitySearch = ({ onSearch, onAdd, searchResults, searching, onClose }) => {
    const [query, setQuery] = useState('');
    const inputRef = useRef(null);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const handleChange = (e) => {
        const val = e.target.value;
        setQuery(val);
        onSearch(val);
    };

    const handleAdd = (city) => {
        onAdd({
            name: city.name,
            country: city.country,
            countryCode: city.country,
            lat: city.lat,
            lon: city.lon,
        });
        setQuery('');
    };

    return (
        <div className="glass-strong rounded-2xl p-5 animate-slide-up">
            <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                    <input
                        id="city-search-input"
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={handleChange}
                        placeholder="Search for a city..."
                        className="input pl-11 pr-4"
                    />
                    {searching && (
                        <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400 animate-spin" />
                    )}
                </div>
                <button
                    id="close-search-btn"
                    onClick={onClose}
                    className="p-3 rounded-xl hover:bg-white/10 text-white/40 hover:text-white transition-colors shrink-0"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Results */}
            {query.length >= 2 && (
                <div className="space-y-2">
                    {searchResults.length === 0 && !searching && query.length >= 2 && (
                        <p className="text-white/30 text-sm text-center py-4">
                            No cities found for "{query}"
                        </p>
                    )}

                    {searchResults.map((city, i) => (
                        <div
                            key={`${city.name}-${city.lat}-${i}`}
                            className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center shrink-0">
                                    <MapPin className="w-4 h-4 text-primary-400" />
                                </div>
                                <div className="min-w-0">
                                    <p className="font-medium text-sm truncate">
                                        {city.name}
                                        {city.state ? `, ${city.state}` : ''}
                                    </p>
                                    <p className="text-white/40 text-xs">
                                        {getCountryFlag(city.country)} {city.country}
                                    </p>
                                </div>
                            </div>
                            <button
                                id={`add-city-${city.name.replace(/\s/g, '-').toLowerCase()}`}
                                onClick={() => handleAdd(city)}
                                className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-600/20 hover:bg-primary-600/40 text-primary-300 text-xs font-medium transition-all border border-primary-500/30 hover:border-primary-500/60"
                            >
                                <Plus className="w-3 h-3" />
                                Add
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {query.length < 2 && (
                <p className="text-white/30 text-xs text-center py-3">
                    Type at least 2 characters to search
                </p>
            )}
        </div>
    );
};

export default CitySearch;
