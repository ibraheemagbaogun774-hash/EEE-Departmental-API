
import sequelize from '../config/database.js';
import User from './user.model.js';
import Resource from './resource.model.js';
import Announcement from './announcement.model.js';

// Resource relationships
User.hasMany(Resource, {
  foreignKey: 'uploadedBy',
  as: 'uploadedResources',
  onDelete: 'RESTRICT',
});

Resource.belongsTo(User, {
  foreignKey: 'uploadedBy',
  as: 'uploader',
});

User.hasMany(Resource, {
  foreignKey: 'reviewedBy',
  as: 'reviewedResources',
  onDelete: 'SET NULL',
});

Resource.belongsTo(User, {
  foreignKey: 'reviewedBy',
  as: 'reviewer',
});

// Announcement relationships
User.hasMany(Announcement, {
  foreignKey: 'createdBy',
  as: 'announcements',
  onDelete: 'RESTRICT',
});

Announcement.belongsTo(User, {
  foreignKey: 'createdBy',
  as: 'creator',
});

export { sequelize, User, Resource, Announcement };
