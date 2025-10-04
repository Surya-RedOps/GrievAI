const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Grievance = require('../models/Grievance');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');
const { sendEmail } = require('../utils/email');
const { sendSMS } = require('../utils/sms');
const { manualEscalation } = require('../utils/escalation');

const router = express.Router();

// Apply protection and admin authorization to all routes
router.use(protect);
router.use(authorize('admin', 'super_admin'));

// @desc    Get all grievances (admin view)
// @route   GET /api/admin/grievances
// @access  Private (Admin)
router.get('/grievances', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(['submitted', 'acknowledged', 'in_review', 'investigating', 'escalated_level_1', 'escalated_level_2', 'resolved', 'closed', 'rejected']),
  query('category').optional().isIn(['academic', 'administrative', 'harassment', 'infrastructure', 'financial', 'disciplinary', 'hostel', 'library', 'transport', 'medical', 'other']),
  query('urgency').optional().isIn(['low', 'medium', 'high']),
  query('assignedTo').optional().isMongoId(),
  query('search').optional().isLength({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.urgency) filter.urgency = req.query.urgency;
    if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;

    // Add search functionality
    if (req.query.search) {
      filter.$or = [
        { trackingId: { $regex: req.query.search, $options: 'i' } },
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    // For regular admins, only show grievances from their department
    if (req.user.role === 'admin' && req.user.department) {
      filter.assignedDepartment = req.user.department;
    }

    const grievances = await Grievance.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('submittedBy', 'name email role idNumber department')
      .populate('assignedTo', 'name role department')
      .populate('comments.author', 'name role');

    const total = await Grievance.countDocuments(filter);

    // Get statistics
    const stats = await Grievance.aggregate([
      { $match: req.user.role === 'admin' && req.user.department ? { assignedDepartment: req.user.department } : {} },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statusStats = {};
    stats.forEach(stat => {
      statusStats[stat._id] = stat.count;
    });

    res.json({
      success: true,
      data: {
        grievances,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit
        },
        statistics: statusStats
      }
    });
  } catch (error) {
    console.error('Get admin grievances error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch grievances'
    });
  }
});

// @desc    Get single grievance (admin view)
// @route   GET /api/admin/grievances/:id
// @access  Private (Admin)
router.get('/grievances/:id', async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id)
      .populate('submittedBy', 'name email phone role idNumber department')
      .populate('assignedTo', 'name email role department')
      .populate('comments.author', 'name role')
      .populate('statusHistory.changedBy', 'name role');

    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: 'Grievance not found'
      });
    }

    // Check department access for regular admins
    if (req.user.role === 'admin' && req.user.department && 
        grievance.assignedDepartment !== req.user.department) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this grievance'
      });
    }

    res.json({
      success: true,
      data: { grievance }
    });
  } catch (error) {
    console.error('Get single grievance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch grievance'
    });
  }
});

// @desc    Update grievance status
// @route   PUT /api/admin/grievances/:id/status
// @access  Private (Admin)
router.put('/grievances/:id/status', [
  body('status').isIn(['acknowledged', 'in_review', 'investigating', 'escalated_level_1', 'escalated_level_2', 'resolved', 'closed', 'rejected']).withMessage('Invalid status'),
  body('comment').optional().trim().isLength({ max: 1000 }).withMessage('Comment cannot exceed 1000 characters'),
  body('resolutionSummary').optional().trim().isLength({ max: 2000 }).withMessage('Resolution summary cannot exceed 2000 characters'),
  body('actionTaken').optional().trim().isLength({ max: 1000 }).withMessage('Action taken cannot exceed 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { status, comment, resolutionSummary, actionTaken } = req.body;

    const grievance = await Grievance.findById(req.params.id)
      .populate('submittedBy', 'name email phone');

    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: 'Grievance not found'
      });
    }

    // Check department access for regular admins
    if (req.user.role === 'admin' && req.user.department && 
        grievance.assignedDepartment !== req.user.department) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this grievance'
      });
    }

    const oldStatus = grievance.status;

    // Update status
    grievance.addStatusHistory(status, req.user._id, comment);

    // Handle resolution
    if (status === 'resolved') {
      grievance.resolution = {
        summary: resolutionSummary || '',
        resolvedBy: req.user._id,
        resolvedAt: new Date(),
        actionTaken: actionTaken || ''
      };
      grievance.resolution.resolutionTime = grievance.calculateResolutionTime();
    }

    await grievance.save();

    // Create notification for complainant
    await Notification.createNotification({
      recipient: grievance.submittedBy._id,
      grievance: grievance._id,
      type: 'status_updated',
      title: `Status Update - ${grievance.trackingId}`,
      message: `Your grievance status has been updated to: ${status}`,
      priority: status === 'resolved' ? 'high' : 'medium'
    });

    // Send email notification
    try {
      await sendEmail({
        email: grievance.submittedBy.email,
        template: 'statusUpdate',
        data: {
          userName: grievance.submittedBy.name,
          trackingId: grievance.trackingId,
          newStatus: status,
          updatedBy: req.user.name,
          updatedAt: new Date().toLocaleString(),
          comment: comment || '',
          trackingUrl: `${process.env.FRONTEND_URL}/track/${grievance.trackingId}`
        }
      });
    } catch (emailError) {
      console.error('Failed to send status update email:', emailError);
    }

    // Send SMS notification
    try {
      if (grievance.submittedBy.phone) {
        await sendSMS({
          phone: grievance.submittedBy.phone,
          template: 'statusUpdate',
          data: {
            trackingId: grievance.trackingId,
            newStatus: status,
            comment: comment || ''
          }
        });
      }
    } catch (smsError) {
      console.error('Failed to send status update SMS:', smsError);
    }

    // Emit real-time notification
    req.io.to(grievance.submittedBy._id.toString()).emit('status_updated', {
      grievanceId: grievance._id,
      trackingId: grievance.trackingId,
      oldStatus,
      newStatus: status,
      updatedBy: req.user.name,
      comment: comment || '',
      updatedAt: new Date()
    });

    res.json({
      success: true,
      message: 'Status updated successfully',
      data: {
        grievance: {
          id: grievance._id,
          trackingId: grievance.trackingId,
          status: grievance.status,
          resolution: grievance.resolution,
          updatedAt: grievance.updatedAt
        }
      }
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update status'
    });
  }
});

// @desc    Assign grievance to user
// @route   PUT /api/admin/grievances/:id/assign
// @access  Private (Admin)
router.put('/grievances/:id/assign', [
  body('assignedTo').optional().isMongoId().withMessage('Invalid user ID'),
  body('department').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Department name required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { assignedTo, department } = req.body;

    const grievance = await Grievance.findById(req.params.id)
      .populate('submittedBy', 'name email phone');

    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: 'Grievance not found'
      });
    }

    let assignedUser = null;
    if (assignedTo) {
      assignedUser = await User.findById(assignedTo);
      if (!assignedUser) {
        return res.status(400).json({
          success: false,
          message: 'Assigned user not found'
        });
      }
    }

    const oldAssignedTo = grievance.assignedTo;

    // Update assignment
    grievance.assignedTo = assignedTo || null;
    grievance.assignedDepartment = department || assignedUser?.department || null;

    // Add status history
    const assignmentMessage = assignedUser 
      ? `Assigned to ${assignedUser.name} (${assignedUser.department || 'No Department'})`
      : `Assigned to ${department} department`;
    
    grievance.addStatusHistory('acknowledged', req.user._id, assignmentMessage);

    await grievance.save();

    // Create notifications
    if (assignedUser) {
      await Notification.createNotification({
        recipient: assignedUser._id,
        grievance: grievance._id,
        type: 'assignment_changed',
        title: `Grievance Assigned - ${grievance.trackingId}`,
        message: `A new grievance has been assigned to you.`,
        priority: grievance.urgency === 'high' ? 'high' : 'medium'
      });

      // Emit real-time notification to assigned user
      req.io.to(assignedUser._id.toString()).emit('grievance_assigned', {
        grievanceId: grievance._id,
        trackingId: grievance.trackingId,
        title: grievance.title,
        urgency: grievance.urgency,
        assignedBy: req.user.name
      });
    }

    // Notify complainant
    await Notification.createNotification({
      recipient: grievance.submittedBy._id,
      grievance: grievance._id,
      type: 'assignment_changed',
      title: `Assignment Update - ${grievance.trackingId}`,
      message: assignmentMessage,
      priority: 'medium'
    });

    res.json({
      success: true,
      message: 'Grievance assigned successfully',
      data: {
        grievance: {
          id: grievance._id,
          trackingId: grievance.trackingId,
          assignedTo: grievance.assignedTo,
          assignedDepartment: grievance.assignedDepartment,
          status: grievance.status
        }
      }
    });
  } catch (error) {
    console.error('Assign grievance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign grievance'
    });
  }
});

// @desc    Escalate grievance manually
// @route   POST /api/admin/grievances/:id/escalate
// @access  Private (Admin)
router.post('/grievances/:id/escalate', [
  body('level').isInt({ min: 1, max: 2 }).withMessage('Escalation level must be 1 or 2'),
  body('reason').trim().isLength({ min: 5, max: 500 }).withMessage('Reason must be between 5 and 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { level, reason } = req.body;

    const grievance = await manualEscalation(req.params.id, level, req.user._id, reason, req.io);

    res.json({
      success: true,
      message: `Grievance escalated to level ${level} successfully`,
      data: {
        grievance: {
          id: grievance._id,
          trackingId: grievance.trackingId,
          status: grievance.status,
          escalationHistory: grievance.escalationHistory
        }
      }
    });
  } catch (error) {
    console.error('Manual escalation error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to escalate grievance'
    });
  }
});

// @desc    Get dashboard analytics
// @route   GET /api/admin/analytics
// @access  Private (Admin)
router.get('/analytics', async (req, res) => {
  try {
    const departmentFilter = req.user.role === 'admin' && req.user.department 
      ? { assignedDepartment: req.user.department } 
      : {};

    // Status distribution
    const statusStats = await Grievance.aggregate([
      { $match: departmentFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Category distribution
    const categoryStats = await Grievance.aggregate([
      { $match: departmentFilter },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Urgency distribution
    const urgencyStats = await Grievance.aggregate([
      { $match: departmentFilter },
      { $group: { _id: '$urgency', count: { $sum: 1 } } }
    ]);

    // Monthly trends (last 12 months)
    const monthlyStats = await Grievance.aggregate([
      { 
        $match: { 
          ...departmentFilter,
          createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) }
        } 
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Average resolution time
    const resolutionStats = await Grievance.aggregate([
      { 
        $match: { 
          ...departmentFilter,
          status: 'resolved',
          'resolution.resolutionTime': { $exists: true }
        } 
      },
      {
        $group: {
          _id: null,
          avgResolutionTime: { $avg: '$resolution.resolutionTime' },
          totalResolved: { $sum: 1 }
        }
      }
    ]);

    // Overdue grievances
    const overdueCount = await Grievance.countDocuments({
      ...departmentFilter,
      dueDate: { $lt: new Date() },
      status: { $nin: ['resolved', 'closed', 'rejected'] }
    });

    // Recent activity
    const recentActivity = await Grievance.find(departmentFilter)
      .sort({ updatedAt: -1 })
      .limit(10)
      .populate('submittedBy', 'name role')
      .populate('assignedTo', 'name role')
      .select('trackingId title status urgency updatedAt');

    res.json({
      success: true,
      data: {
        statusDistribution: statusStats.reduce((acc, stat) => {
          acc[stat._id] = stat.count;
          return acc;
        }, {}),
        categoryDistribution: categoryStats.reduce((acc, stat) => {
          acc[stat._id] = stat.count;
          return acc;
        }, {}),
        urgencyDistribution: urgencyStats.reduce((acc, stat) => {
          acc[stat._id] = stat.count;
          return acc;
        }, {}),
        monthlyTrends: monthlyStats,
        averageResolutionTime: resolutionStats[0]?.avgResolutionTime || 0,
        totalResolved: resolutionStats[0]?.totalResolved || 0,
        overdueCount,
        recentActivity
      }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics'
    });
  }
});

// @desc    Get users for assignment
// @route   GET /api/admin/users
// @access  Private (Admin)
router.get('/users', [
  query('role').optional().isIn(['admin', 'staff']),
  query('department').optional().trim()
], async (req, res) => {
  try {
    const filter = { 
      role: { $in: ['admin', 'staff'] },
      isActive: true,
      isApproved: true
    };

    if (req.query.role) filter.role = req.query.role;
    if (req.query.department) filter.department = req.query.department;

    const users = await User.find(filter)
      .select('name email role department')
      .sort({ name: 1 });

    res.json({
      success: true,
      data: { users }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
});

module.exports = router;