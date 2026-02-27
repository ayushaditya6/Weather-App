const express = require('express');
const router = express.Router();
const { getCities, addCity, deleteCity, toggleFavorite } = require('../controllers/cityController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', getCities);
router.post('/', addCity);
router.delete('/:id', deleteCity);
router.patch('/:id/favorite', toggleFavorite);

module.exports = router;
