const asyncHandler = require('../utils/asyncHandler');
const Lead = require('../models/Lead');

// @desc  Get all leads (with filtering, sorting, pagination, search)
// @route GET /api/leads
// @access Private
exports.getLeads = asyncHandler(async (req, res) => {
  const reqQuery = { ...req.query };
  const removeFields = ['select', 'sort', 'page', 'limit', 'search'];
  removeFields.forEach((p) => delete reqQuery[p]);

  let queryStr = JSON.stringify(reqQuery).replace(
    /\b(gt|gte|lt|lte|in)\b/g,
    (m) => `$${m}`
  );
  let filter = JSON.parse(queryStr);

  // Text search across name, email, phone
  if (req.query.search) {
    const rx = new RegExp(req.query.search, 'i');
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { location: rx }];
  }

  let query = Lead.find(filter).populate({ path: 'assignedTo', select: 'name email' });

  // Field selection
  if (req.query.select) {
    query = query.select(req.query.select.split(',').join(' '));
  }

  // Sorting
  query = query.sort(
    req.query.sort ? req.query.sort.split(',').join(' ') : '-createdAt'
  );

  // Pagination
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;
  const total = await Lead.countDocuments(filter);

  query = query.skip(skip).limit(limit);
  const leads = await query;

  const pagination = {};
  if (skip + leads.length < total) pagination.next = { page: page + 1, limit };
  if (skip > 0) pagination.prev = { page: page - 1, limit };

  res.status(200).json({
    success: true,
    count: leads.length,
    total,
    pagination,
    data: leads,
  });
});

// @desc  Get single lead
// @route GET /api/leads/:id
// @access Private
exports.getLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id).populate({
    path: 'assignedTo',
    select: 'name email',
  });

  if (!lead) {
    return res.status(404).json({ success: false, error: 'Lead not found' });
  }

  res.status(200).json({ success: true, data: lead });
});

// @desc  Create new lead
// @route POST /api/leads
// @access Private
exports.createLead = asyncHandler(async (req, res) => {
  if (!req.body.assignedTo) req.body.assignedTo = req.user.id;

  const lead = await Lead.create(req.body);
  res.status(201).json({ success: true, data: lead });
});

// @desc  Update lead
// @route PUT /api/leads/:id
// @access Private
exports.updateLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!lead) {
    return res.status(404).json({ success: false, error: 'Lead not found' });
  }

  res.status(200).json({ success: true, data: lead });
});

// @desc  Delete lead
// @route DELETE /api/leads/:id
// @access Private
exports.deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);

  if (!lead) {
    return res.status(404).json({ success: false, error: 'Lead not found' });
  }

  await lead.deleteOne();
  res.status(200).json({ success: true, data: {} });
});

// @desc  Add note to lead
// @route POST /api/leads/:id/notes
// @access Private
exports.addNote = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);

  if (!lead) {
    return res.status(404).json({ success: false, error: 'Lead not found' });
  }

  if (!req.body.text?.trim()) {
    return res.status(400).json({ success: false, error: 'Note text is required' });
  }

  lead.notes.unshift({ text: req.body.text.trim() });
  await lead.save();

  res.status(200).json({ success: true, data: lead.notes });
});

// @desc  Add follow-up to lead
// @route POST /api/leads/:id/followups
// @access Private
exports.addFollowUp = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);

  if (!lead) {
    return res.status(404).json({ success: false, error: 'Lead not found' });
  }

  const { date, remark } = req.body;
  if (!date || !remark) {
    return res.status(400).json({ success: false, error: 'Date and remark are required' });
  }

  lead.followUps.unshift({ date, remark });
  await lead.save();

  res.status(200).json({ success: true, data: lead.followUps });
});
