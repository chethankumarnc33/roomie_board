const mongoose = require('mongoose');

const fridgeItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Fridge item name is required'],
      trim: true,
      minlength: [1, 'Fridge item name cannot be empty'],
      maxlength: [100, 'Fridge item name cannot exceed 100 characters'],
    },
    quantity: {
      type: Number,
      min: [0, 'Fridge quantity cannot be negative'],
      validate: {
        validator: (value) => Number.isSafeInteger(value),
        message: 'Fridge quantity must be a whole number',
      },
      default: 1,
    },
    manualQuantity: {
      type: Number,
      min: [0, 'Manual fridge quantity cannot be negative'],
      validate: {
        validator: (value) => Number.isSafeInteger(value),
        message: 'Manual fridge quantity must be a whole number',
      },
      default: undefined,
    },
    purchaseSources: {
      type: [
        new mongoose.Schema(
          {
            groceryId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: 'Grocery',
              required: true,
            },
            quantity: {
              type: Number,
              min: [0, 'Purchased quantity cannot be negative'],
              validate: {
                validator: (value) => Number.isSafeInteger(value),
                message: 'Purchased quantity must be a whole number',
              },
              required: true,
            },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },
  {
    optimisticConcurrency: true,
  }
);

const FridgeItem = mongoose.model('FridgeItem', fridgeItemSchema);

module.exports = FridgeItem;
