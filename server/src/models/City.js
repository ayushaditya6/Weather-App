const mongoose = require('mongoose');

const citySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        name: {
            type: String,
            required: [true, 'City name is required'],
            trim: true,
        },
        country: {
            type: String,
            trim: true,
            default: '',
        },
        countryCode: {
            type: String,
            trim: true,
            default: '',
        },
        lat: {
            type: Number,
            required: true,
        },
        lon: {
            type: Number,
            required: true,
        },
        isFavorite: {
            type: Boolean,
            default: false,
        },
        addedAt: {
            type: Date,
            default: Date.now,
        },
        // Cache last weather to reduce API calls
        lastWeather: {
            type: mongoose.Schema.Types.Mixed,
            default: null,
        },
        lastWeatherFetch: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

// Ensure a user can't add the same city twice (by lat/lon)
citySchema.index({ user: 1, lat: 1, lon: 1 }, { unique: true });

module.exports = mongoose.model('City', citySchema);
