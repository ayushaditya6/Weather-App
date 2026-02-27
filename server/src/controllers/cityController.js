const City = require('../models/City');

// @desc    Get all cities for user
// @route   GET /api/cities
// @access  Private
const getCities = async (req, res, next) => {
    try {
        const cities = await City.find({ user: req.user._id }).sort({ isFavorite: -1, addedAt: -1 });
        res.json({ cities });
    } catch (error) {
        next(error);
    }
};

// @desc    Add a city
// @route   POST /api/cities
// @access  Private
const addCity = async (req, res, next) => {
    try {
        const { name, country, countryCode, lat, lon } = req.body;

        if (!name || lat === undefined || lon === undefined) {
            return res.status(400).json({ error: 'name, lat, and lon are required' });
        }

        // Check if user already has this city
        const existing = await City.findOne({
            user: req.user._id,
            lat: { $gte: lat - 0.01, $lte: lat + 0.01 },
            lon: { $gte: lon - 0.01, $lte: lon + 0.01 },
        });

        if (existing) {
            return res.status(409).json({ error: 'This city is already on your dashboard' });
        }

        // Limit to 10 cities per user
        const count = await City.countDocuments({ user: req.user._id });
        if (count >= 10) {
            return res.status(400).json({ error: 'Maximum 10 cities allowed. Remove one to add another.' });
        }

        const city = await City.create({
            user: req.user._id,
            name,
            country: country || '',
            countryCode: countryCode || '',
            lat: parseFloat(lat),
            lon: parseFloat(lon),
        });

        res.status(201).json({ city, message: `${name} added to your dashboard` });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ error: 'This city is already on your dashboard' });
        }
        next(error);
    }
};

// @desc    Delete a city
// @route   DELETE /api/cities/:id
// @access  Private
const deleteCity = async (req, res, next) => {
    try {
        const city = await City.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id, // Strict ownership check
        });

        if (!city) {
            return res.status(404).json({ error: 'City not found' });
        }

        res.json({ message: `${city.name} removed from your dashboard` });
    } catch (error) {
        next(error);
    }
};

// @desc    Toggle favorite status
// @route   PATCH /api/cities/:id/favorite
// @access  Private
const toggleFavorite = async (req, res, next) => {
    try {
        const city = await City.findOne({
            _id: req.params.id,
            user: req.user._id, // Strict ownership check
        });

        if (!city) {
            return res.status(404).json({ error: 'City not found' });
        }

        city.isFavorite = !city.isFavorite;
        await city.save();

        res.json({
            city,
            message: city.isFavorite
                ? `${city.name} added to favorites ⭐`
                : `${city.name} removed from favorites`,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getCities, addCity, deleteCity, toggleFavorite };
