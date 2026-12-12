const FridgeItem = require('../models/FridgeItem');
const { createHttpError } = require('./apiHelpers');

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getPurchaseQuantity = (grocery) => {
  const quantity = Number(grocery.quantity);
  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    throw createHttpError(
      400,
      `The quantity for "${grocery.name}" must be a positive whole number before it can be added to the fridge`
    );
  }
  return quantity;
};

const getManualQuantity = (item) => {
  if (Number.isSafeInteger(item.manualQuantity)) {
    return item.manualQuantity;
  }

  const sourcedQuantity = item.purchaseSources.reduce(
    (total, source) => total + source.quantity,
    0
  );
  return Math.max(0, item.quantity - sourcedQuantity);
};

const syncPurchasedGrocery = async (grocery) => {
  const quantity = getPurchaseQuantity(grocery);
  const matchingName = new RegExp(`^${escapeRegExp(grocery.name.trim())}$`, 'i');
  let fridgeItem = await FridgeItem.findOne({ name: matchingName });

  if (!fridgeItem) {
    fridgeItem = await FridgeItem.create({
      name: grocery.name,
      quantity,
      manualQuantity: 0,
      purchaseSources: [{ groceryId: grocery._id, quantity }],
    });
    return fridgeItem;
  }

  fridgeItem.manualQuantity = getManualQuantity(fridgeItem);
  const source = fridgeItem.purchaseSources.find(
    (entry) => entry.groceryId.toString() === grocery._id.toString()
  );

  if (source) {
    fridgeItem.quantity += quantity - source.quantity;
    source.quantity = quantity;
  } else {
    fridgeItem.purchaseSources.push({ groceryId: grocery._id, quantity });
    fridgeItem.quantity += quantity;
  }

  await fridgeItem.save();
  return fridgeItem;
};

const removePurchasedGrocery = async (grocery) => {
  const fridgeItem = await FridgeItem.findOne({
    'purchaseSources.groceryId': grocery._id,
  });
  if (!fridgeItem) {
    return null;
  }

  const manualQuantity = getManualQuantity(fridgeItem);
  const remainingSources = fridgeItem.purchaseSources.filter(
    (source) => source.groceryId.toString() !== grocery._id.toString()
  );
  const remainingPurchasedQuantity = remainingSources.reduce(
    (total, source) => total + source.quantity,
    0
  );
  const nextQuantity = manualQuantity + remainingPurchasedQuantity;

  if (nextQuantity === 0) {
    await FridgeItem.findByIdAndDelete(fridgeItem._id);
    return null;
  }

  fridgeItem.manualQuantity = manualQuantity;
  fridgeItem.purchaseSources = remainingSources;
  fridgeItem.quantity = nextQuantity;
  await fridgeItem.save();
  return fridgeItem;
};

module.exports = {
  getPurchaseQuantity,
  syncPurchasedGrocery,
  removePurchasedGrocery,
};
