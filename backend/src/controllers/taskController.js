const Task = require('../models/Task');
const {
  createHttpError,
  ensureValidObjectId,
  pickFields,
} = require('../utils/apiHelpers');

const ALLOWED_TASK_FIELDS = ['title', 'description', 'assignedTo', 'dueDate', 'status'];
const VALID_STATUSES = ['Pending', 'Completed'];

/**
 * @desc    Retrieve all tasks (with optional status filtering)
 * @route   GET /api/tasks
 */
const getTasks = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.status !== undefined) {
      if (!VALID_STATUSES.includes(req.query.status)) {
        throw createHttpError(
          400,
          `Invalid status filter. Allowed values: ${VALID_STATUSES.join(', ')}`
        );
      }
      filter.status = req.query.status;
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve a single task by ID
 * @route   GET /api/tasks/:id
 */
const getTaskById = async (req, res, next) => {
  try {
    ensureValidObjectId(req.params.id, 'task');

    const task = await Task.findById(req.params.id);
    if (!task) {
      throw createHttpError(404, 'Task not found');
    }

    res.status(200).json({
      status: 'success',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 */
const createTask = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_TASK_FIELDS);
    const task = await Task.create(payload);

    res.status(201).json({
      status: 'success',
      message: 'Task created successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update task details or status
 * @route   PUT /api/tasks/:id
 */
const updateTask = async (req, res, next) => {
  try {
    ensureValidObjectId(req.params.id, 'task');

    const updates = pickFields(req.body, ALLOWED_TASK_FIELDS);
    if (Object.keys(updates).length === 0) {
      throw createHttpError(400, 'Provide at least one valid task field to update');
    }

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!task) {
      throw createHttpError(404, 'Task not found');
    }

    res.status(200).json({
      status: 'success',
      message: 'Task updated successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a task by ID
 * @route   DELETE /api/tasks/:id
 */
const deleteTask = async (req, res, next) => {
  try {
    ensureValidObjectId(req.params.id, 'task');

    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      throw createHttpError(404, 'Task not found');
    }

    res.status(200).json({
      status: 'success',
      message: 'Task deleted successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
