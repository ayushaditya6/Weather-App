const express = require('express');
const router = express.Router();
const { searchCities, getCurrentWeather, getForecast, getDashboardWeather } = require('../controllers/weatherController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/search', searchCities);
router.get('/current', getCurrentWeather);
router.get('/forecast', getForecast);
router.get('/dashboard', getDashboardWeather);

module.exports = router;
