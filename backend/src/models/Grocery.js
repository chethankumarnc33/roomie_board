const mongoose = require('mongoose');

const grocerySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Grocery item name is required'],
      trim: true,
      minlength: [1, 'Grocery item name cannot be empty'],
      maxlength: [100, 'Grocery item name cannot exceed 100 characters'],
    },
    quantity: {
      type: String,
      trim: true,
      validate: {
        validator: (value) =>
          /^\d+$/.test(value) &&
          Number.isSafeInteger(Number(value)) &&
          Number(value) >= 1,
        message: 'Quantity must be a positive whole number',
      },
      default: '1',
    },
    purchased: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },
  {
    versionKey: false,
  }
);

const Grocery = mongoose.model('Grocery', grocerySchema);

module.exports = Grocery;
