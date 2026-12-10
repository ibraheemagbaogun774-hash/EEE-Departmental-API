
import { Op } from 'sequelize';
import { Resource } from '../models/index.js';

// STUDENT: Submit a resource
export const submitResource = async (req, res) => {
  try {
    const {
      title,
      courseCode,
      level,
      category,
      description,
      fileUrl,
    } = req.body;

    if (!title || !courseCode || !level || !category || !fileUrl) {
      return res.status(400).json({
        message: 'Please provide all required resource details.',
      });
    }

    const resource = await Resource.create({
      title: title.trim(),
      courseCode: courseCode.trim().toUpperCase(),
      level,
      category,
      description,
      fileUrl,
      uploadedBy: req.user.id,
      status: 'pending',
    });

    return res.status(201).json({
      message: 'Resource submitted successfully. Awaiting executive approval.',
      resource,
    });
  } catch (error) {
    console.error('Resource submission error:', error);
    return res.status(500).json({
      message: 'Unable to submit resource.',
    });
  }
};


// AUTHENTICATED USERS: View approved resources

// AUTHENTICATED USERS: View approved resources
export const getApprovedResources = async (req, res) => {
  try {
    const {
      courseCode,
      level,
      category,
      search,
      page = 1,
      limit = 10,
    } = req.query;

    // Validate pagination values
    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

    // Calculate how many records to skip
    const offset = (currentPage - 1) * pageSize;

    const where = { status: 'approved' };

    if (courseCode) {
      where.courseCode = courseCode.toUpperCase();
    }

    if (level) {
      where.level = level;
    }

    if (category) {
      where.category = category;
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { courseCode: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { count, rows: resources } = await Resource.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: pageSize,
      offset,
    });

    return res.status(200).json({
      count,
      currentPage,
      totalPages: Math.ceil(count / pageSize),
      pageSize,
      resources,
    });
  } catch (error) {
    console.error('Fetch resources error:', error);
    return res.status(500).json({
      message: 'Unable to retrieve resources.',
    });
  }
};


// EXECUTIVES: View pending submissions

// EXECUTIVES: View pending submissions
export const getPendingResources = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (currentPage - 1) * pageSize;

    const { count, rows: resources } = await Resource.findAndCountAll({
      where: { status: 'pending' },
      order: [['createdAt', 'ASC']],
      limit: pageSize,
      offset,
    });

    return res.status(200).json({
      count,
      currentPage,
      totalPages: Math.ceil(count / pageSize),
      pageSize,
      resources,
    });
  } catch (error) {
    console.error('Pending resources error:', error);
    return res.status(500).json({
      message: 'Unable to retrieve pending resources.',
    });
  }
};


// EXECUTIVES: Approve or reject a resource
export const reviewResource = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be approved or rejected.',
      });
    }

    const resource = await Resource.findByPk(id);

    if (!resource) {
      return res.status(404).json({
        message: 'Resource not found.',
      });
    }

    if (resource.status !== 'pending') {
      return res.status(400).json({
        message: 'This resource has already been reviewed.',
      });
    }

    await resource.update({
      status,
      reviewedBy: req.user.id,
      reviewedAt: new Date(),
    });

    return res.status(200).json({
      message: `Resource ${status} successfully.`,
      resource,
    });
  } catch (error) {
    console.error('Resource review error:', error);
    return res.status(500).json({
      message: 'Unable to review resource.',
    });
  }
};


// EXECUTIVES: Delete a resource
export const deleteResource = async (req, res) => {
  try {
    const { id } = req.params;

    const resource = await Resource.findByPk(id);

    if (!resource) {
      return res.status(404).json({
        message: 'Resource not found.',
      });
    }

    await resource.destroy();

    return res.status(200).json({
      message: 'Resource deleted successfully.',
    });
  } catch (error) {
    console.error('Resource deletion error:', error);
    return res.status(500).json({
      message: 'Unable to delete resource.',
    });
  }
};
