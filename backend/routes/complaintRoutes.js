const express = require('express');
const multer = require('multer');
const router = express.Router();
const { analyzeComplaint } = require('../controllers/complaintController');
const { getComplaints, getComplaintById, createComplaint, updateComplaintStatus, uploadAttachment, readAttachment, previewPriority } = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');

const upload = multer({ limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 } }).single('file');

router.route('/')
  .get(protect, getComplaints)
  .post(protect, authorize('citizen'), createComplaint);

router.post('/preview', protect, authorize('citizen'), previewPriority);
router.post('/:id/analysis', protect, authorize('ministry_admin', 'gov_admin', 'super_admin'), analyzeComplaint);

router.route('/upload')
  .get(protect, readAttachment)
  .post(protect, authorize('citizen'), (req, res, next) => {
    upload(req, res, error => {
      if (error) return res.status(400).json({ message: 'Upload one photo up to 5 MB.' });
      next();
    });
  }, uploadAttachment);

router.route('/:id')
  .get(protect, getComplaintById);

router.route('/:id/status')
  .put(protect, authorize('ministry_admin', 'gov_admin', 'super_admin'), updateComplaintStatus);

module.exports = router;
