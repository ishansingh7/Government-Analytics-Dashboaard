const express = require('express');
const router = express.Router();
const { getMinistries, getMinistryById, createMinistry, updateBudget, updateMinistry, deleteMinistry } = require('../controllers/ministryController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(getMinistries)
  .post(protect, authorize('super_admin'), createMinistry);

router.post('/:id/analysis', protect, authorize('ministry_admin', 'gov_admin', 'super_admin'), require('../ministryAI').ministryReview);
router.get('/:id/budget.xlsx', protect, authorize('super_admin'), require('../budgetWorkbook').downloadBudget);

router.route('/:id')
  .get(getMinistryById)
  .put(protect, authorize('super_admin'), updateMinistry)
  .delete(protect, authorize('super_admin'), deleteMinistry);

router.route('/:id/budget')
  .put(protect, authorize('super_admin', 'gov_admin', 'ministry_admin'), updateBudget);

module.exports = router;
