const express = require('express');
const multer = require('multer');
const { body, validationResult, query } = require('express-validator');
const Grievance = require('../models/Grievance');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');
const { sendEmail } = require('../utils/email');
const { sendSMS } = require('../utils/sms');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images, PDFs, and documents are allowed.'));
    }
  }
});

// @desc    Submit a new grievance
// @route   POST /api/grievances
// @access  Private
router.post('/', protect, upload.array('attachments', 5), [
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('description').trim().isLength({ min: 10, max: 5000 }).withMessage('Description must be between 10 and 5000 characters'),
  body('category').isIn(['academic', 'administrative', 'harassment', 'infrastructure', 'financial', 'disciplinary', 'hostel', 'library', 'transport', 'medical', 'other']).withMessage('Invalid category'),
  body('urgency').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid urgency level'),
  body('isConfidential').optional().isBoolean().withMessage('Confidential flag must be boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, description, category, urgency, isConfidential } = req.body;

    // Create grievance
    const grievance = new Grievance({
      title,
      description,
      category,
      urgency: urgency || 'medium',
      isConfidential: isConfidential || false,
      submittedBy: req.user._id
    });

    // Handle file attachments
    if (req.files && req.files.length > 0) {
      // In production, upload to cloud storage (Cloudinary, AWS S3, etc.)
      // For now, we'll store file info (in production, replace with actual upload)
      grievance.attachments = req.files.map(file => ({
        filename: `${Date.now()}-${file.originalname}`,
        originalName: file.originalname,
        url: `/uploads/${Date.now()}-${file.originalname}`, // Replace with actual cloud URL
        fileType: file.mimetype,
        fileSize: file.size,
        uploadedAt: new Date()
      }));
    }

    // Add initial status history
    grievance.addStatusHistory('submitted', req.user._id, 'Grievance submitted by user');

    await grievance.save();

    // Populate user data for response
    await grievance.populate('submittedBy', 'name email phone');

    // Create notification for user
    await Notification.createNotification({
      recipient: req.user._id,
      grievance: grievance._id,
      type: 'grievance_submitted',
      title: `Grievance Submitted - ${grievance.trackingId}`,
      message: `Your grievance "${title}" has been submitted successfully.`,
      priority: urgency === 'high' ? 'high' : 'medium'
    });

    // Send confirmation email
    try {
      await sendEmail({
        email: req.user.email,
        template: 'grievanceSubmitted',
        data: {
          userName: req.user.name,
          trackingId: grievance.trackingId,
          title: grievance.title,
          category: grievance.category,
          urgency: grievance.urgency,
          submittedAt: grievance.createdAt.toLocaleString(),
          trackingUrl: `${process.env.FRONTEND_URL}/track/${grievance.trackingId}`
        }
      });
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
    }

    // Send confirmation SMS
    try {
      if (req.user.phone) {
        await sendSMS({
          phone: req.user.phone,
          template: 'grievanceSubmitted',
          data: {
            trackingId: grievance.trackingId,
            trackingUrl: `${process.env.FRONTEND_URL}/track/${grievance.trackingId}`
          }
        });
      }
    } catch (smsError) {
      console.error('Failed to send confirmation SMS:', smsError);
    }

    // Emit real-time notification
    req.io.to(req.user._id.toString()).emit('grievance_submitted', {
      grievance: {
        id: grievance._id,
        trackingId: grievance.trackingId,
        title: grievance.title,
        status: grievance.status,
        createdAt: grievance.createdAt
      }
    });

    res.status(201).json({
      success: true,
      message: 'Grievance submitted successfully',
      data: {
        grievance: {
          id: grievance._id,
          trackingId: grievance.trackingId,
          title: grievance.title,
          description: grievance.description,
          category: grievance.category,
          urgency: grievance.urgency,
          status: grievance.status,
          isConfidential: grievance.isConfidential,
          attachments: grievance.attachments,
          createdAt: grievance.createdAt,
          dueDate: grievance.dueDate
        }
      }
    });
  } catch (error) {
    console.error('Grievance submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit grievance'
    });
  }
});

// @desc    Get user's grievances
// @route   GET /api/grievances/my
// @access  Private
router.get('/my', protect, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('status').optional().isIn(['submitted', 'acknowledged', 'in_review', 'investigating', 'escalated_level_1', 'escalated_level_2', 'resolved', 'closed', 'rejected']),
  query('category').optional().isIn(['academic', 'administrative', 'harassment', 'infrastructure', 'financial', 'disciplinary', 'hostel', 'library', 'transport', 'medical', 'other'])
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
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = { submittedBy: req.user._id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;

    // Get grievances
    const grievances = await Grievance.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('assignedTo', 'name role department')
      .select('-comments.isInternal');

    const total = await Grievance.countDocuments(filter);

    res.json({
      success: true,
      data: {
        grievances,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit
        }
      }
    });
  } catch (error) {
    console.error('Get user grievances error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch grievances'
    });
  }
});

// @desc    Get grievance by tracking ID
// @route   GET /api/grievances/track/:trackingId
// @access  Public (but limited info for non-owners)
router.get('/track/:trackingId', async (req, res) => {
  try {
    const grievance = await Grievance.findOne({ trackingId: req.params.trackingId })
      .populate('submittedBy', 'name role')
      .populate('assignedTo', 'name role department')
      .populate('comments.author', 'name role');

    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: 'Grievance not found'
      });
    }

    // Check if user is authenticated and is the owner or admin
    let isOwner = false;
    let isAdmin = false;
    
    if (req.user) {
      isOwner = grievance.submittedBy._id.toString() === req.user._id.toString();
      isAdmin = ['admin', 'super_admin'].includes(req.user.role);
    }

    // Filter data based on access level
    let responseData = {
      trackingId: grievance.trackingId,
      title: grievance.title,
      category: grievance.category,
      urgency: grievance.urgency,
      status: grievance.status,
      createdAt: grievance.createdAt,
      statusHistory: grievance.statusHistory.map(history => ({
        status: history.status,
        timestamp: history.timestamp,
        comment: history.comment
      }))
    };

    // Add more details for owner or admin
    if (isOwner || isAdmin) {
      responseData = {
        ...responseData,
        id: grievance._id,
        description: grievance.description,
        isConfidential: grievance.isConfidential,
        submittedBy: grievance.submittedBy,
        assignedTo: grievance.assignedTo,
        attachments: grievance.attachments,
        comments: grievance.comments.filter(comment => 
          !comment.isInternal || isAdmin
        ),
        escalationHistory: grievance.escalationHistory,
        resolution: grievance.resolution,
        feedback: grievance.feedback,
        dueDate: grievance.dueDate,
        updatedAt: grievance.updatedAt
      };
    }

    // Add view tracking for authenticated users
    if (req.user && !grievance.viewedBy.some(view => view.user.toString() === req.user._id.toString())) {
      grievance.viewedBy.push({ user: req.user._id });
      await grievance.save();
    }

    res.json({
      success: true,
      data: { grievance: responseData }
    });
  } catch (error) {
    console.error('Track grievance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch grievance details'
    });
  }
});

// @desc    Add comment to grievance
// @route   POST /api/grievances/:id/comments
// @access  Private
router.post('/:id/comments', protect, [
  body('content').trim().isLength({ min: 1, max: 2000 }).withMessage('Comment must be between 1 and 2000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const grievance = await Grievance.findById(req.params.id)
      .populate('submittedBy', 'name email phone');

    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: 'Grievance not found'
      });
    }

    // Check if user can comment (owner or admin/assigned user)
    const isOwner = grievance.submittedBy._id.toString() === req.user._id.toString();
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);
    const isAssigned = grievance.assignedTo && grievance.assignedTo.toString() === req.user._id.toString();

    if (!isOwner && !isAdmin && !isAssigned) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to comment on this grievance'
      });
    }

    // Add comment
    grievance.addComment(req.user._id, req.body.content, req.body.isInternal || false);
    await grievance.save();

    // Populate the new comment
    await grievance.populate('comments.author', 'name role');

    // Create notification for relevant users
    const recipients = [grievance.submittedBy._id];
    if (grievance.assignedTo && !recipients.includes(grievance.assignedTo)) {
      recipients.push(grievance.assignedTo);
    }

    // Remove the comment author from recipients
    const filteredRecipients = recipients.filter(id => id.toString() !== req.user._id.toString());

    for (const recipientId of filteredRecipients) {
      await Notification.createNotification({
        recipient: recipientId,
        grievance: grievance._id,
        type: 'comment_added',
        title: `New Comment - ${grievance.trackingId}`,
        message: `${req.user.name} added a comment to your grievance.`,
        priority: 'medium'
      });

      // Emit real-time notification
      req.io.to(recipientId.toString()).emit('comment_added', {
        grievanceId: grievance._id,
        trackingId: grievance.trackingId,
        comment: {
          author: {
            name: req.user.name,
            role: req.user.role
          },
          content: req.body.content,
          createdAt: new Date()
        }
      });
    }

    const latestComment = grievance.comments[grievance.comments.length - 1];

    res.json({
      success: true,
      message: 'Comment added successfully',
      data: {
        comment: {
          id: latestComment._id,
          content: latestComment.content,
          author: latestComment.author,
          createdAt: latestComment.createdAt,
          isInternal: latestComment.isInternal
        }
      }
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add comment'
    });
  }
});

// @desc    Submit feedback for resolved grievance
// @route   POST /api/grievances/:id/feedback
// @access  Private
router.post('/:id/feedback', protect, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim().isLength({ max: 1000 }).withMessage('Comment cannot exceed 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: 'Grievance not found'
      });
    }

    // Check if user is the owner
    if (grievance.submittedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the grievance submitter can provide feedback'
      });
    }

    // Check if grievance is resolved
    if (grievance.status !== 'resolved') {
      return res.status(400).json({
        success: false,
        message: 'Feedback can only be provided for resolved grievances'
      });
    }

    // Check if feedback already exists
    if (grievance.feedback && grievance.feedback.rating) {
      return res.status(400).json({
        success: false,
        message: 'Feedback has already been provided for this grievance'
      });
    }

    // Add feedback
    grievance.feedback = {
      rating: req.body.rating,
      comment: req.body.comment || '',
      submittedAt: new Date()
    };

    await grievance.save();

    res.json({
      success: true,
      message: 'Feedback submitted successfully',
      data: {
        feedback: grievance.feedback
      }
    });
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit feedback'
    });
  }
});

// Apply protect middleware to all routes below
router.use(protect);

module.exports = router;