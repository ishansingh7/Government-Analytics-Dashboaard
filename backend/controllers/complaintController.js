const Complaint = require('../models/Complaint');
const Ministry = require('../models/Ministry');
const Attachment = require('../models/Attachment');
const { randomUUID } = require('node:crypto');
const { predict, analyze } = require('../complaintAI');
const { predictPriority, estimate, confirmedDate, targetDays } = require('../triage');

function withSuggestion(complaint) {
  if (complaint.prediction || complaint.status === 'Resolved') return complaint;
  // Older cases retain their assigned priority. No writes or retroactive deadlines on read.
  return { ...complaint.toJSON(), prediction: predictPriority(complaint.title, complaint.description) };
}

function validText(title, description) {
  return typeof title === 'string' && title.trim() && typeof description === 'string' && description.trim();
}

function directory() {
  return Ministry.find({}).select('name description').sort({ _id: 1 }).lean();
}

exports.previewPriority = async (req, res) => {
  const { title, description } = req.body;
  if (!validText(title, description)) return res.status(400).json({ message: 'Enter a title and description first.' });
  const prediction = await predict({ title, description }, await directory());
  res.json({ ...prediction, days: targetDays[prediction.priority] });
};

// @desc    Get all complaints
// @route   GET /api/complaints
// @access  Private
exports.getComplaints = async (req, res) => {
  try {
    let query = {};
    const { ministryId } = req.query;
    
    // If citizen, only see their own complaints
    if (req.user.role === 'citizen') {
      query.userId = req.user._id;
    }
    // If ministry admin, only see complaints for their ministry
    else if (req.user.role === 'ministry_admin') {
      const ministry = await Ministry.findOne({ adminId: req.user._id });
      if (ministry) {
        query.ministryId = ministry._id;
      } else {
        return res.json([]); // Not assigned to any ministry
      }
    }
    // gov_admin / super_admin sees all
    // Allow filtering by ministryId for super/gov admins
    if ((req.user.role === 'gov_admin' || req.user.role === 'super_admin') && ministryId) {
      query.ministryId = ministryId;
    }

    const complaints = await Complaint.find(query)
      .populate('userId', 'name email')
      .populate('ministryId', 'name')
      .sort({ createdAt: -1 });
      
    res.json(req.user.role === 'citizen' ? complaints : complaints.map(withSuggestion));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

async function complaintScope(user, id) {
  if (user.role === 'citizen') return { _id: id, userId: user._id };
  if (user.role === 'ministry_admin') {
    const ministry = await Ministry.findOne({ adminId: user._id });
    return { _id: id, ministryId: ministry ? ministry._id : { $in: [] } };
  }
  return { _id: id };
}

exports.analyzeComplaint = async (req, res) => {
  const complaint = await Complaint.findOne(await complaintScope(req.user, req.params.id))
    .select('title description ministryId').lean();
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
  const history = await Complaint.find({
    ministryId: complaint.ministryId, _id: { $ne: complaint._id },
  }).select('title description status createdAt').sort({ createdAt: -1 }).limit(100).lean();
  res.set('Cache-Control', 'no-store').json(await analyze(complaint, history, await directory()));
};

// @desc    Get complaint by ID
// @route   GET /api/complaints/:id
// @access  Private
exports.getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findOne(await complaintScope(req.user, req.params.id))
      .populate('userId', 'name email')
      .populate('ministryId', 'name');
      
    if (complaint) {
      res.json(req.user.role === 'citizen' ? complaint : withSuggestion(complaint));
    } else {
      res.status(404).json({ message: 'Complaint not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a complaint
// @route   POST /api/complaints
// @access  Private/Citizen
exports.createComplaint = async (req, res) => {
  const { title, description, ministryId, location, attachments, projectType, projectBudget } = req.body;

  try {
    if (!validText(title, description) || !await Ministry.exists({ _id: ministryId })) {
      return res.status(400).json({ message: 'Enter a title, description and valid ministry.' });
    }
    if (attachments != null && (!Array.isArray(attachments) ||
        attachments.some(key => typeof key !== 'string') ||
        await Attachment.countDocuments({ key: { $in: attachments }, owner: req.user._id }) !== attachments.length)) {
      return res.status(400).json({ message: 'Invalid complaint attachments.' });
    }
    const prediction = await predict({ title, description }, await directory());
    const createdAt = new Date();
    const complaint = await Complaint.create({
      createdAt,
      prediction,
      priority: prediction.priority,
      resolutionTarget: estimate(prediction.priority, createdAt),
      title,
      description,
      ministryId,
      userId: req.user._id,
      location,
      attachments: attachments || [],
      projectType: projectType || 'General',
      projectBudget: projectBudget || 0,
    });
    
    res.status(201).json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload attachment (photo)
// @route   POST /api/complaints/upload
// @access  Private
exports.uploadAttachment = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const { mimetype, buffer } = req.file;
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(mimetype)) {
    return res.status(400).json({ message: 'Choose a JPEG, PNG, WebP or GIF photo.' });
  }
  const url = '/uploads/' + randomUUID();
  await Attachment.create({ key: url, owner: req.user._id, mime: mimetype, data: buffer });
  res.status(201).json({ url });
};

exports.readAttachment = async (req, res) => {
  const { key } = req.query;
  if (typeof key !== 'string') return res.sendStatus(400);
  const filter = { key };
  if (req.user.role === 'citizen') filter.owner = req.user._id;
  if (req.user.role === 'ministry_admin') {
    const ministry = await Ministry.findOne({ adminId: req.user._id });
    if (!ministry || !await Complaint.exists({ ministryId: ministry._id, attachments: key })) {
      return res.sendStatus(404);
    }
  }
  const photo = await Attachment.findOne(filter).select('+data');
  if (!photo) return res.sendStatus(404);
  res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
  res.type(photo.mime).send(photo.data);
};

// @desc    Update complaint status and related fields
// @route   PUT /api/complaints/:id/status
// @access  Private/Ministry Admin or Gov Admin
exports.updateComplaintStatus = async (req, res) => {
  const { status, resolutionRemarks, priority, completionPercentage, pendingWork, spentAmount, projectBudget } = req.body;

  try {
    const complaint = await Complaint.findOne(await complaintScope(req.user, req.params.id));
    
    if (complaint) {
      complaint.status = status || complaint.status;
      if (complaint.status !== 'Resolved') complaint.resolvedAt = undefined;
      
      if (status === 'Resolved' && !complaint.resolvedAt) {
        complaint.resolvedAt = Date.now();
      }
      
      if (resolutionRemarks !== undefined) {
        complaint.resolutionRemarks = resolutionRemarks;
      }

      if (priority !== undefined && (typeof priority !== 'string' || !Object.hasOwn(targetDays, priority))) {
        return res.status(400).json({ message: 'Invalid priority.' });
      }
      const priorityChanged = priority && priority !== complaint.priority;
      if (priorityChanged) {
        complaint.priority = priority;
      }
      if (req.body.confirmTarget !== undefined) {
        const date = confirmedDate(req.body.confirmTarget);
        if (!date || complaint.status === 'Resolved') {
          return res.status(400).json({ message: 'Choose today or a future date for an open complaint.' });
        }
        complaint.resolutionTarget = date;
        complaint.targetConfirmedAt = new Date();
      } else if (complaint.status !== 'Resolved' && priorityChanged && !complaint.targetConfirmedAt) {
        complaint.resolutionTarget = estimate(priority, complaint.createdAt);
      }

      if (completionPercentage !== undefined) {
        complaint.completionPercentage = completionPercentage;
      }

      if (pendingWork !== undefined) {
        complaint.pendingWork = pendingWork;
      }

      if (spentAmount !== undefined) {
        complaint.spentAmount = spentAmount;
      }

      if (projectBudget !== undefined) {
        complaint.projectBudget = projectBudget;
      }

      const updatedComplaint = await complaint.save();

      // Keep ministry budget in sync with sum of spent amounts for this ministry
      if (complaint.ministryId && spentAmount !== undefined) {
        const totalSpent = await Complaint.aggregate([
          { $match: { ministryId: complaint.ministryId } },
          { $group: { _id: null, total: { $sum: '$spentAmount' } } }
        ]);

        const ministry = await Ministry.findById(complaint.ministryId);
        if (ministry) {
          ministry.spentBudget = totalSpent?.[0]?.total || 0;
          await ministry.save();
        }
      }

      res.json(withSuggestion(updatedComplaint));
    } else {
      res.status(404).json({ message: 'Complaint not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
