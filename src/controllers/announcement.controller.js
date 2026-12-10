
import { Op } from 'sequelize';
import { Announcement, User } from '../models/index.js';
import { sendEmail } from '../services/email.service.js';

// Prevent HTML injection in announcement content
const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);

// EXECUTIVES: Create announcement
export const createAnnouncement = async (req, res) => {
  try {
    const { title, message, targetLevel } = req.body;

    const validLevels = [
      'ALL', '100L', '200L', '300L', '400L', '500L'
    ];

    if (!title || !message) {
      return res.status(400).json({
        message: 'Title and message are required.',
      });
    }

    if (targetLevel && !validLevels.includes(targetLevel)) {
      return res.status(400).json({
        message: 'Invalid target level.',
      });
    }

    // 1. Save announcement in the database
    const announcement = await Announcement.create({
      title: title.trim(),
      message: message.trim(),
      targetLevel: targetLevel || 'ALL',
      createdBy: req.user.id,
    });

    // 2. Find students who should receive the announcement
    try {
      const recipientWhere = {
        role: 'student',
      };

      if (announcement.targetLevel !== 'ALL') {
        recipientWhere.level = announcement.targetLevel;
      }

      const students = await User.findAll({
        where: recipientWhere,
        attributes: ['email'],
      });

      // 3. Send email to each eligible student
      const emailResults = await Promise.allSettled(
        students.map((student) =>
          sendEmail({
            to: student.email,
            subject: announcement.title,
            html: `
              <h2>${escapeHtml(announcement.title)}</h2>
              <p>${escapeHtml(announcement.message).replace(/\n/g, '<br>')}</p>
              <hr>
              <p>EEE Departmental API</p>
              <small>Electronic and Electrical Engineering Department, LAUTECH</small>
            `,
          })
        )
      );

      const sent = emailResults.filter(
        (result) => result.status === 'fulfilled'
      ).length;

      const failed = emailResults.length - sent;
      emailResults.forEach((result, index) => {
  if (result.status === 'rejected') {
    console.error(
      `Email failed for ${students[index].email}:`,
      result.reason?.message
    );
  }
});

      return res.status(201).json({
        message: 'Announcement created successfully.',
        announcement,
        notifications: {
          totalRecipients: students.length,
          sent,
          failed,
        },
      });

    } catch (emailError) {
      console.error('Notification error:', emailError.message);

      return res.status(201).json({
        message: 'Announcement created, but email notifications could not be processed.',
        announcement,
        notifications: {
          status: 'failed',
        },
      });
    }

  } catch (error) {
    console.error('Create announcement error:', error);

    return res.status(500).json({
      message: 'Unable to create announcement.',
    });
  }
};


// AUTHENTICATED USERS: View relevant announcements
export const getAnnouncements = async (req, res) => {
  try {
    let where = {};

    if (req.user.role === 'student') {
      where.targetLevel = {
        [Op.in]: ['ALL', req.user.level],
      };
    }

    const announcements = await Announcement.findAll({
      where,
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({
      count: announcements.length,
      announcements,
    });
  } catch (error) {
    console.error('Get announcements error:', error);

    return res.status(500).json({
      message: 'Unable to retrieve announcements.',
    });
  }
};


// EXECUTIVES: Update announcement
export const updateAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, message, targetLevel } = req.body;

    const announcement = await Announcement.findByPk(id);

    if (!announcement) {
      return res.status(404).json({
        message: 'Announcement not found.',
      });
    }

    const validLevels = [
      'ALL', '100L', '200L', '300L', '400L', '500L'
    ];

    if (targetLevel && !validLevels.includes(targetLevel)) {
      return res.status(400).json({
        message: 'Invalid target level.',
      });
    }

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({
          message: 'Title cannot be empty.',
        });
      }

      announcement.title = title.trim();
    }

    if (message !== undefined) {
      if (typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({
          message: 'Message cannot be empty.',
        });
      }

      announcement.message = message.trim();
    }

    if (targetLevel !== undefined) {
      announcement.targetLevel = targetLevel;
    }

    await announcement.save();

    return res.status(200).json({
      message: 'Announcement updated successfully.',
      announcement,
    });

  } catch (error) {
    console.error('Update announcement error:', error);

    return res.status(500).json({
      message: 'Unable to update announcement.',
    });
  }
};


// EXECUTIVES: Delete announcement
export const deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;

    const announcement = await Announcement.findByPk(id);

    if (!announcement) {
      return res.status(404).json({
        message: 'Announcement not found.',
      });
    }

    await announcement.destroy();

    return res.status(200).json({
      message: 'Announcement deleted successfully.',
    });

  } catch (error) {
    console.error('Delete announcement error:', error);

    return res.status(500).json({
      message: 'Unable to delete announcement.',
    });
  }
};
