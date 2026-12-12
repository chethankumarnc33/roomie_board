const FridgeItem = require('../models/FridgeItem');
const {
  createHttpError,
  ensureValidObjectId,
} = require('../utils/apiHelpers');

const getFridgeItems = async (req, res, next) => {
  try {
    const items = await FridgeItem.find().sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      count: items.length,
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

const takeFridgeItem = async (req, res, next) => {
  try {
    ensureValidObjectId(req.params.id, 'fridge item');

    if (req.body?.delta !== -1) {
      throw createHttpError(
        400,
        'Fridge stock can only be reduced here; mark a shopping-list item as purchased to add stock'
      );
    }

    const item = await FridgeItem.findById(req.params.id);
    if (!item) {
      throw createHttpError(404, 'Fridge item not found');
    }

    const sourcedQuantity = item.purchaseSources.reduce(
      (total, source) => total + source.quantity,
      0
    );
    let manualQuantity = Number.isSafeInteger(item.manualQuantity)
      ? item.manualQuantity
      : Math.max(0, item.quantity - sourcedQuantity);

    if (item.quantity > 0) {
      const source = item.purchaseSources.find((entry) => entry.quantity > 0);
      if (source) {
        source.quantity -= 1;
      } else {
        manualQuantity -= 1;
      }
      item.quantity -= 1;
    }

    item.manualQuantity = manualQuantity;
    await item.save();

    res.status(200).json({
      status: 'success',
      message: item.quantity === 0 ? 'Fridge item is out of stock' : 'Fridge quantity reduced',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

const removeOutOfStockFridgeItem = async (req, res, next) => {
  try {
    ensureValidObjectId(req.params.id, 'fridge item');

    const item = await FridgeItem.findOneAndDelete({
      _id: req.params.id,
      quantity: 0,
    });

    if (item) {
      return res.status(200).json({
        status: 'success',
        message: 'Out-of-stock fridge item removed',
        data: item,
      });
    }

    const existingItem = await FridgeItem.findById(req.params.id);
    if (!existingItem) {
      throw createHttpError(404, 'Fridge item not found');
    }

    throw createHttpError(409, 'Only out-of-stock fridge items can be removed');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFridgeItems,
  takeFridgeItem,
  removeOutOfStockFridgeItem,
};
