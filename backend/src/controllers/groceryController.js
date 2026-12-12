const Grocery = require('../models/Grocery');
const {
  getPurchaseQuantity,
  removePurchasedGrocery,
  syncPurchasedGrocery,
} = require('../utils/fridgeSync');
const {
  createHttpError,
  ensureValidObjectId,
  pickFields,
} = require('../utils/apiHelpers');

const ALLOWED_GROCERY_FIELDS = ['name', 'quantity', 'purchased'];

/**
 * @desc    Retrieve all grocery items
 * @route   GET /api/groceries
 */
const getGroceries = async (req, res, next) => {
  try {
    const groceries = await Grocery.find().sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      count: groceries.length,
      data: groceries,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a new grocery item
 * @route   POST /api/groceries
 */
const createGrocery = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_GROCERY_FIELDS);
    if (payload.purchased) {
      getPurchaseQuantity({
        name: payload.name,
        quantity: payload.quantity ?? '1',
      });
    }
    const grocery = await Grocery.create(payload);
    if (grocery.purchased) {
      await syncPurchasedGrocery(grocery);
    }

    res.status(201).json({
      status: 'success',
      message: 'Grocery item added successfully',
      data: grocery,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update grocery details or mark as purchased
 * @route   PUT /api/groceries/:id
 */
const updateGrocery = async (req, res, next) => {
  try {
    ensureValidObjectId(req.params.id, 'grocery item');

    const updates = pickFields(req.body, ALLOWED_GROCERY_FIELDS);
    if (Object.keys(updates).length === 0) {
      throw createHttpError(400, 'Provide at least one valid grocery field to update');
    }

    const currentGrocery = await Grocery.findById(req.params.id);
    if (!currentGrocery) {
      throw createHttpError(404, 'Grocery item not found');
    }

    const wasPurchased = currentGrocery.purchased;
    const willBePurchased = updates.purchased ?? wasPurchased;
    if (willBePurchased) {
      getPurchaseQuantity({
        name: updates.name ?? currentGrocery.name,
        quantity: updates.quantity ?? currentGrocery.quantity,
      });
    }

    const grocery = await Grocery.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!grocery) {
      throw createHttpError(404, 'Grocery item not found');
    }

    if (grocery.purchased) {
      await syncPurchasedGrocery(grocery);
    } else if (wasPurchased) {
      await removePurchasedGrocery(grocery);
    }

    res.status(200).json({
      status: 'success',
      message: 'Grocery item updated successfully',
      data: grocery,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a grocery item by ID
 * @route   DELETE /api/groceries/:id
 */
const deleteGrocery = async (req, res, next) => {
  try {
    ensureValidObjectId(req.params.id, 'grocery item');

    const grocery = await Grocery.findByIdAndDelete(req.params.id);
    if (!grocery) {
      throw createHttpError(404, 'Grocery item not found');
    }

    res.status(200).json({
      status: 'success',
      message: 'Grocery item deleted successfully',
      data: grocery,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getGroceries,
  createGrocery,
  updateGrocery,
  deleteGrocery,
};
