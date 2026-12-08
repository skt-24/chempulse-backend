const express = require('express');
const profileController = require('../controllers/profileController');
const quizController = require('../controllers/quizController');
const { validateSubmitQuiz } = require('../validators/quizValidator');
const { validateUpdateProfile } = require('../validators/profileValidator');
const { optionalProtect, protect } = require('../middleware/auth');

const router = express.Router();

router.get('/today', optionalProtect, quizController.getTodayQuiz);

router.use(protect);
router.get('/history', quizController.getHistory);
router.post('/:id/submit', validateSubmitQuiz, quizController.submitQuiz);

router.get('/', profileController.getProfile);
router.patch('/', validateUpdateProfile, profileController.updateProfile);

module.exports = router;
