const express = require('express');

const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { validateAdminPayload } = require('../validators/adminValidator');
const adminLibraryRoutes = require('./adminLibraryRoutes');
const ApiError = require('../utils/apiError');

const router = express.Router();

// ======================================================
// ADMIN AUTHENTICATION
// ======================================================

router.use(protect);

router.post(
  '/articles',
  authorize('admin', 'editor'),
  validateAdminPayload('article'),
  (req, res, next) => {
    if (!req.user.roles.includes('admin') &&
        (req.body.status !== 'draft' || req.body.featured || req.body.ingestionStatus !== 'none')) {
      return next(new ApiError(403, 'Editors can only create unpublished drafts', 'FORBIDDEN'));
    }
    return adminController.createArticle(req, res, next);
  }
);

router.use(authorize('admin'));
router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
router.use(adminLibraryRoutes);

// ======================================================
// DASHBOARD
// ======================================================

router.get(
  '/dashboard/stats',
  adminController.getDashboardStats
);

// ======================================================
// ARTICLES
// ======================================================

router.route('/articles/:id').put(
  validateAdminPayload('article'),
  adminController.updateArticle
).patch(
  validateAdminPayload('article'),
  adminController.updateArticle
);

router.delete(
  '/articles/:id',
  adminController.deleteArticle
);

// ======================================================
// CATEGORIES
// ======================================================

router.post(
  '/categories',
  validateAdminPayload('category'),
  adminController.createCategory
);

router.put(
  '/categories/:id',
  validateAdminPayload('category'),
  adminController.updateCategory
);

// ======================================================
// TOPICS
// ======================================================

router.post(
  '/topics',
  validateAdminPayload('topic'),
  adminController.createTopic
);

router.put(
  '/topics/:id',
  validateAdminPayload('topic'),
  adminController.updateTopic
);

// ======================================================
// MOLECULES
// ======================================================

router.post(
  '/molecules',
  validateAdminPayload('molecule'),
  adminController.createMolecule
);

router.put(
  '/molecules/:id',
  validateAdminPayload('molecule'),
  adminController.updateMolecule
);

// ======================================================
// QUIZZES
// ======================================================

router.post(
  '/quizzes',
  validateAdminPayload('quiz'),
  adminController.createQuiz
);

router.put(
  '/quizzes/:id',
  validateAdminPayload('quiz'),
  adminController.updateQuiz
);

// ======================================================
// CATEGORY HUB
// ======================================================

router.post(
  '/hubs',
  validateAdminPayload('hub'),
  adminController.upsertCategoryHub
);

// ======================================================
// VINTAGE ARCHIVE
// ======================================================

router.post(
  '/vintage',
  validateAdminPayload('vintage'),
  adminController.createVintage
);

router.put(
  '/vintage/:id',
  validateAdminPayload('vintage'),
  adminController.updateVintage
);

router.delete(
  '/vintage/:id',
  adminController.deleteVintage
);

module.exports = router;
