const mongoose = require('mongoose');

const grievanceSchema = new mongoose.Schema({
  trackingId: {
    type: String,
    unique: true,
    required: true
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [5000, 'Description cannot exceed 5000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'academic',
      'administrative',
      'harassment',
      'infrastructure',
      'financial',
      'disciplinary',
      'hostel',
      'library',
      'transport',
      'medical',
      'other'
    ]
  },
  urgency: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: [
      'submitted',
      'acknowledged',
      'in_review',
      'investigating',
      'escalated_level_1',
      'escalated_level_2',
      'resolved',
      'closed',
      'rejected'
    ],
    default: 'submitted'
  },
  isConfidential: {
    type: Boolean,
    default: false
  },
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedDepartment: {
    type: String,
    trim: true
  },
  attachments: [{
    filename: String,
    originalName: String,
    url: String,
    fileType: String,
    fileSize: Number,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  comments: [{
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true,
      maxlength: [2000, 'Comment cannot exceed 2000 characters']
    },
    isInternal: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  statusHistory: [{
    status: {
      type: String,
      required: true
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    comment: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  escalationHistory: [{
    level: {
      type: Number,
      required: true
    },
    escalatedAt: {
      type: Date,
      default: Date.now
    },
    escalatedBy: {
      type: String,
      enum: ['system', 'manual'],
      default: 'system'
    },
    reason: String
  }],
  resolution: {
    summary: String,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resolvedAt: Date,
    resolutionTime: Number, // in hours
    actionTaken: String
  },
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    submittedAt: Date
  },
  dueDate: Date,
  lastEscalationCheck: {
    type: Date,
    default: Date.now
  },
  viewedBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    viewedAt: {
      type: Date,
      default: Date.now
    }
  }],
  tags: [String],
  priority: {
    type: Number,
    default: 1,
    min: 1,
    max: 5
  }
}, {
  timestamps: true
});

// Indexes
grievanceSchema.index({ trackingId: 1 });
grievanceSchema.index({ submittedBy: 1 });
grievanceSchema.index({ assignedTo: 1 });
grievanceSchema.index({ status: 1 });
grievanceSchema.index({ category: 1 });
grievanceSchema.index({ urgency: 1 });
grievanceSchema.index({ createdAt: -1 });
grievanceSchema.index({ dueDate: 1 });

// Pre-save middleware to generate tracking ID
grievanceSchema.pre('save', async function(next) {
  if (!this.trackingId) {
    const year = new Date().getFullYear();
    const count = await this.constructor.countDocuments({
      createdAt: {
        $gte: new Date(year, 0, 1),
        $lt: new Date(year + 1, 0, 1)
      }
    });
    this.trackingId = `GRV${year}${String(count + 1).padStart(6, '0')}`;
  }
  
  // Set due date based on urgency if not set
  if (!this.dueDate) {
    const days = this.urgency === 'high' ? 3 : this.urgency === 'medium' ? 7 : 14;
    this.dueDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  }
  
  next();
});

// Method to add status history
grievanceSchema.methods.addStatusHistory = function(status, changedBy, comment) {
  this.statusHistory.push({
    status,
    changedBy,
    comment,
    timestamp: new Date()
  });
  this.status = status;
};

// Method to add comment
grievanceSchema.methods.addComment = function(author, content, isInternal = false) {
  this.comments.push({
    author,
    content,
    isInternal,
    createdAt: new Date()
  });
};

// Method to calculate resolution time
grievanceSchema.methods.calculateResolutionTime = function() {
  if (this.resolution && this.resolution.resolvedAt) {
    const diffMs = this.resolution.resolvedAt - this.createdAt;
    return Math.round(diffMs / (1000 * 60 * 60)); // hours
  }
  return null;
};

// Virtual for overdue status
grievanceSchema.virtual('isOverdue').get(function() {
  return this.dueDate && this.dueDate < new Date() && !['resolved', 'closed'].includes(this.status);
});

// Virtual for days since submission
grievanceSchema.virtual('daysSinceSubmission').get(function() {
  const diffMs = Date.now() - this.createdAt;
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
});

module.exports = mongoose.model('Grievance', grievanceSchema);