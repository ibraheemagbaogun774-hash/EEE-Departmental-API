
import { Op } from 'sequelize';
import { randomUUID } from 'crypto';
import { Resource } from '../models/index.js';
import supabase from '../config/supabase.js';

const BUCKET = 'eee-resources';
const SIGNED_URL_EXPIRY = 3600;

// STUDENT: Submit a resource
export const submitResource = async (req, res) => {
  let uploadedPath;

  try {
    const {
      title,
      courseCode,
      level,
      category,
      description,
    } = req.body;

    if (!title || !courseCode || !level || !category || !req.file) {
      return res.status(400).json({
        message: 'Please provide all required details and attach a file.',
      });
    }

    const { data: uploadedFile, error: uploadError } = await supabase.storage
  .from(BUCKET)
  .upload(uploadedPath, req.file.buffer, {
    contentType: req.file.mimetype,
    upsert: false,
  });

if (uploadError) throw uploadError;

uploadedPath = uploadedFile.path;

    const resource = await Resource.create({
      title: title.trim(),
      courseCode: courseCode.trim().toUpperCase(),
      level,
      category,
      description,
      fileUrl: uploadedPath,
      uploadedBy: req.user.id,
      status: 'pending',
    });

    return res.status(201).json({
      message: 'Resource submitted successfully. Awaiting executive approval.',
      resource: await addDownloadUrl(resource),
    });
  } catch (error) {
    console.error('Resource submission error:', error);

    // Remove uploaded file if database creation failed
    if (uploadedPath) {
      await supabase.storage.from(BUCKET).remove([uploadedPath]);
    }

    return res.status(500).json({
      message: 'Unable to submit resource.',
    });
  }
};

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

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (currentPage - 1) * pageSize;

    const where = { status: 'approved' };

    if (courseCode) where.courseCode = courseCode.toUpperCase();
    if (level) where.level = level;
    if (category) where.category = category;

    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { courseCode: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { count, rows } = await Resource.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: pageSize,
      offset,
    });

    const resources = await Promise.all(rows.map(addDownloadUrl));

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
export const getPendingResources = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (currentPage - 1) * pageSize;

    const { count, rows } = await Resource.findAndCountAll({
      where: { status: 'pending' },
      order: [['createdAt', 'ASC']],
      limit: pageSize,
      offset,
    });

    const resources = await Promise.all(rows.map(addDownloadUrl));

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

// Generate a temporary download URL for a private resource
const addDownloadUrl = async (resource) => {
  const data = resource.toJSON
    ? resource.toJSON()
    : { ...resource };

  try {
    const folder = data.fileUrl.split('/')[0];
    const filename = data.fileUrl.split('/').slice(1).join('/');

    const { data: files, error: listError } = await supabase.storage
      .from(BUCKET)
      .list(folder, { search: filename });

    console.log('FILE PATH:', data.fileUrl);
    console.log('STORAGE FILE CHECK:', files);
    console.log('STORAGE LIST ERROR:', listError);

    const { data: signed, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(data.fileUrl, SIGNED_URL_EXPIRY);

    if (error) throw error;

    return {
      ...data,
      downloadUrl: signed.signedUrl,
      fileMissing: false,
    };
  } catch (error) {
    console.error('SIGNED URL ERROR:', data.fileUrl, error);

    return {
      ...data,
      downloadUrl: null,
      fileMissing: true,
    };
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
      resource: await addDownloadUrl(resource),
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

    const filePath = resource.fileUrl;

    await resource.destroy();

    const { error } = await supabase.storage
      .from(BUCKET)
      .remove([filePath]);

    if (error) {
      console.error('Storage file deletion error:', error);
    }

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
