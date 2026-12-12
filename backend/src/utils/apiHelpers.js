const mongoose = require('mongoose');

/**
 * Creates an Error instance with an HTTP statusCode attached.
 */
const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/**
 * Validates that an ID parameter is a well-formed MongoDB ObjectId.
 */
const ensureValidObjectId = (id, resourceName = 'resource') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createHttpError(400, `Invalid ${resourceName} ID format`);
  }
};

/**
 * Picks only allowed defined properties from an input object.
 */
const pickFields = (source = {}, allowedFields = []) => {
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    return {};
  }

  return allowedFields.reduce((acc, field) => {
    if (Object.prototype.hasOwnProperty.call(source, field) && source[field] !== undefined) {
      acc[field] = source[field];
    }
    return acc;
  }, {});
};

/**
 * Fails fast with 503 when Mongoose is not actively connected to MongoDB.
 */
const ensureDatabaseConnected = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return next(createHttpError(503, 'Database connection is unavailable'));
  }
  return next();
};

module.exports = {
  createHttpError,
  ensureValidObjectId,
  pickFields,
  ensureDatabaseConnected,
};
