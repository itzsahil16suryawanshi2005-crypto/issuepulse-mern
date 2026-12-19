const Issue = require('../models/Issue');

// Escape regex metacharacters to safely filter user search terms
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Get all issues with optional status, priority, category, and search filters
// @route   GET /api/issues
const getIssues = async (req, res, next) => {
  try {
    const { status, priority, category, search } = req.query;
    const filter = {};

    if (status && status !== 'All') filter.status = status;
    if (priority && priority !== 'All') filter.priority = priority;
    if (category && category !== 'All') filter.category = category;

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { reporter: regex }];
    }

    const issues = await Issue.find(filter).sort({ createdAt: -1 }).lean();

    res.status(200).json({
      success: true,
      count: issues.length,
      data: issues,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get aggregated KPI counts in a single MongoDB pipeline
// @route   GET /api/issues/stats
const getIssueStats = async (req, res, next) => {
  try {
    const [result] = await Issue.aggregate([
      {
        $facet: {
          total: [{ $count: 'count' }],
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          criticalOpen: [
            { $match: { priority: 'Critical', status: { $ne: 'Resolved' } } },
            { $count: 'count' },
          ],
        },
      },
    ]);

    const statusMap = { Open: 0, 'In Progress': 0, Resolved: 0 };
    for (const item of result?.byStatus || []) {
      if (item._id in statusMap) {
        statusMap[item._id] = item.count;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        total: result?.total?.[0]?.count || 0,
        open: statusMap['Open'],
        inProgress: statusMap['In Progress'],
        resolved: statusMap['Resolved'],
        critical: result?.criticalOpen?.[0]?.count || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single issue by ID
// @route   GET /api/issues/:id
const getIssueById = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id).lean();

    if (!issue) {
      res.status(404);
      throw new Error(`Issue not found with ID: ${req.params.id}`);
    }

    res.status(200).json({ success: true, data: issue });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new issue
// @route   POST /api/issues
const createIssue = async (req, res, next) => {
  try {
    const { title, description, status, priority, category, reporter } = req.body;

    const issue = await Issue.create({
      title,
      description,
      status,
      priority,
      category,
      reporter,
    });

    res.status(201).json({
      success: true,
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing issue
// @route   PUT /api/issues/:id
const updateIssue = async (req, res, next) => {
  try {
    const allowedFields = ['title', 'description', 'status', 'priority', 'category', 'reporter'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const issue = await Issue.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!issue) {
      res.status(404);
      throw new Error(`Issue not found with ID: ${req.params.id}`);
    }

    res.status(200).json({
      success: true,
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an issue
// @route   DELETE /api/issues/:id
const deleteIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findByIdAndDelete(req.params.id);

    if (!issue) {
      res.status(404);
      throw new Error(`Issue not found with ID: ${req.params.id}`);
    }

    res.status(200).json({
      success: true,
      message: 'Issue deleted successfully',
      data: { id: issue._id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getIssues,
  getIssueStats,
  getIssueById,
  createIssue,
  updateIssue,
  deleteIssue,
};
