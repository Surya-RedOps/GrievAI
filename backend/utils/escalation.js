const Grievance = require('../models/Grievance');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { sendEmail } = require('./email');
const { sendSMS } = require('./sms');

// Check for grievances that need escalation
exports.checkEscalations = async (io) => {
  try {
    const now = new Date();
    const level1Days = parseInt(process.env.ESCALATION_DAYS_LEVEL_1) || 7;
    const level2Days = parseInt(process.env.ESCALATION_DAYS_LEVEL_2) || 14;

    // Find grievances that need level 1 escalation
    const level1Candidates = await Grievance.find({
      status: { $in: ['submitted', 'acknowledged', 'in_review'] },
      createdAt: { $lte: new Date(now - level1Days * 24 * 60 * 60 * 1000) },
      'escalationHistory.level': { $ne: 1 }
    }).populate('submittedBy assignedTo');

    // Find grievances that need level 2 escalation
    const level2Candidates = await Grievance.find({
      status: { $in: ['submitted', 'acknowledged', 'in_review', 'investigating', 'escalated_level_1'] },
      createdAt: { $lte: new Date(now - level2Days * 24 * 60 * 60 * 1000) },
      'escalationHistory.level': { $ne: 2 }
    }).populate('submittedBy assignedTo');

    // Process level 1 escalations
    for (const grievance of level1Candidates) {
      await escalateGrievance(grievance, 1, io);
    }

    // Process level 2 escalations
    for (const grievance of level2Candidates) {
      await escalateGrievance(grievance, 2, io);
    }

    console.log(`Escalation check completed: ${level1Candidates.length} level 1, ${level2Candidates.length} level 2`);
  } catch (error) {
    console.error('Escalation check failed:', error);
  }
};

// Escalate a specific grievance
const escalateGrievance = async (grievance, level, io) => {
  try {
    // Add escalation to history
    grievance.escalationHistory.push({
      level,
      escalatedAt: new Date(),
      escalatedBy: 'system',
      reason: `Automatic escalation after ${level === 1 ? process.env.ESCALATION_DAYS_LEVEL_1 : process.env.ESCALATION_DAYS_LEVEL_2} days`
    });

    // Update status
    const newStatus = level === 1 ? 'escalated_level_1' : 'escalated_level_2';
    grievance.addStatusHistory(newStatus, null, `Automatically escalated to level ${level}`);

    // Find appropriate escalation target
    let escalationTarget;
    if (level === 1) {
      // Escalate to department head or admin
      escalationTarget = await User.findOne({
        role: 'admin',
        department: grievance.assignedDepartment || 'general',
        isActive: true,
        isApproved: true
      });
    } else {
      // Escalate to super admin
      escalationTarget = await User.findOne({
        role: 'super_admin',
        isActive: true,
        isApproved: true
      });
    }

    if (escalationTarget) {
      grievance.assignedTo = escalationTarget._id;
    }

    await grievance.save();

    // Create notifications
    const notifications = [];

    // Notify the complainant
    const complainantNotification = await Notification.createNotification({
      recipient: grievance.submittedBy._id,
      grievance: grievance._id,
      type: 'escalated',
      title: `Grievance Escalated - ${grievance.trackingId}`,
      message: `Your grievance has been escalated to level ${level} for faster resolution.`,
      priority: level === 2 ? 'high' : 'medium'
    });
    notifications.push(complainantNotification);

    // Notify the new assignee
    if (escalationTarget) {
      const assigneeNotification = await Notification.createNotification({
        recipient: escalationTarget._id,
        grievance: grievance._id,
        type: 'assignment_changed',
        title: `Escalated Grievance Assigned - ${grievance.trackingId}`,
        message: `An escalated grievance has been assigned to you for resolution.`,
        priority: 'high'
      });
      notifications.push(assigneeNotification);
    }

    // Send real-time notifications via Socket.io
    if (io) {
      notifications.forEach(notification => {
        io.to(notification.recipient.toString()).emit('notification', {
          id: notification._id,
          type: notification.type,
          title: notification.title,
          message: notification.message,
          priority: notification.priority,
          createdAt: notification.createdAt
        });
      });
    }

    // Send email notifications
    try {
      // Email to complainant
      if (grievance.submittedBy.email) {
        await sendEmail({
          email: grievance.submittedBy.email,
          template: 'statusUpdate',
          data: {
            userName: grievance.submittedBy.name,
            trackingId: grievance.trackingId,
            newStatus: newStatus,
            updatedBy: 'System (Automatic Escalation)',
            updatedAt: new Date().toLocaleString(),
            comment: `Your grievance has been escalated to level ${level} for priority handling.`,
            trackingUrl: `${process.env.FRONTEND_URL}/track/${grievance.trackingId}`
          }
        });
      }

      // Email to new assignee
      if (escalationTarget && escalationTarget.email) {
        await sendEmail({
          email: escalationTarget.email,
          subject: `Urgent: Escalated Grievance Assignment - ${grievance.trackingId}`,
          template: 'statusUpdate',
          data: {
            userName: escalationTarget.name,
            trackingId: grievance.trackingId,
            newStatus: 'Assigned (Escalated)',
            updatedBy: 'System',
            updatedAt: new Date().toLocaleString(),
            comment: `This grievance has been escalated and requires immediate attention.`,
            trackingUrl: `${process.env.FRONTEND_URL}/admin/grievances/${grievance._id}`
          }
        });
      }
    } catch (emailError) {
      console.error('Failed to send escalation emails:', emailError);
    }

    // Send SMS notifications
    try {
      // SMS to complainant
      if (grievance.submittedBy.phone) {
        await sendSMS({
          phone: grievance.submittedBy.phone,
          template: 'escalated',
          data: {
            trackingId: grievance.trackingId,
            level
          }
        });
      }
    } catch (smsError) {
      console.error('Failed to send escalation SMS:', smsError);
    }

    console.log(`Grievance ${grievance.trackingId} escalated to level ${level}`);
  } catch (error) {
    console.error(`Failed to escalate grievance ${grievance.trackingId}:`, error);
  }
};

// Manual escalation by admin
exports.manualEscalation = async (grievanceId, level, adminId, reason, io) => {
  try {
    const grievance = await Grievance.findById(grievanceId)
      .populate('submittedBy assignedTo');

    if (!grievance) {
      throw new Error('Grievance not found');
    }

    // Add escalation to history
    grievance.escalationHistory.push({
      level,
      escalatedAt: new Date(),
      escalatedBy: 'manual',
      reason: reason || `Manual escalation by admin`
    });

    // Update status
    const newStatus = level === 1 ? 'escalated_level_1' : 'escalated_level_2';
    grievance.addStatusHistory(newStatus, adminId, reason);

    await grievance.save();

    // Send notifications (similar to automatic escalation)
    await escalateGrievance(grievance, level, io);

    return grievance;
  } catch (error) {
    console.error('Manual escalation failed:', error);
    throw error;
  }
};

// Check for overdue grievances
exports.checkOverdueGrievances = async (io) => {
  try {
    const now = new Date();
    
    const overdueGrievances = await Grievance.find({
      dueDate: { $lt: now },
      status: { $nin: ['resolved', 'closed', 'rejected'] },
      lastEscalationCheck: { $lt: new Date(now - 24 * 60 * 60 * 1000) } // Check once per day
    }).populate('submittedBy assignedTo');

    for (const grievance of overdueGrievances) {
      // Update last escalation check
      grievance.lastEscalationCheck = now;
      await grievance.save();

      // Create overdue notification
      const notification = await Notification.createNotification({
        recipient: grievance.assignedTo || grievance.submittedBy._id,
        grievance: grievance._id,
        type: 'overdue',
        title: `Overdue Grievance - ${grievance.trackingId}`,
        message: `This grievance is overdue and requires immediate attention.`,
        priority: 'urgent'
      });

      // Send real-time notification
      if (io) {
        io.to(notification.recipient.toString()).emit('notification', notification);
      }

      // Send email reminder
      if (grievance.assignedTo && grievance.assignedTo.email) {
        await sendEmail({
          email: grievance.assignedTo.email,
          subject: `URGENT: Overdue Grievance - ${grievance.trackingId}`,
          template: 'statusUpdate',
          data: {
            userName: grievance.assignedTo.name,
            trackingId: grievance.trackingId,
            newStatus: 'OVERDUE',
            updatedBy: 'System',
            updatedAt: new Date().toLocaleString(),
            comment: 'This grievance is past its due date and requires immediate action.',
            trackingUrl: `${process.env.FRONTEND_URL}/admin/grievances/${grievance._id}`
          }
        });
      }
    }

    console.log(`Overdue check completed: ${overdueGrievances.length} overdue grievances`);
  } catch (error) {
    console.error('Overdue check failed:', error);
  }
};