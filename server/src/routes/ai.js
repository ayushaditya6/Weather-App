const express = require('express');
const router = express.Router();
const { chat, clearHistory, getInsights } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/chat', chat);
router.delete('/history', clearHistory);
router.post('/insights', getInsights);

module.exports = router;
