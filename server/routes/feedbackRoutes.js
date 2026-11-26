const express = require('express');
const router = express.Router();
const {
  submitFeedback,
  getMyFeedback,
  submitSeniorTip,
  getApprovedSeniorTips,
} = require('../controllers/feedbackController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', submitFeedback);
router.get('/my', getMyFeedback);
router.post('/senior-tip', submitSeniorTip);
router.get('/senior-tips', getApprovedSeniorTips);

module.exports = router;
