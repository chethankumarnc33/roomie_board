const express = require('express');
const {
  getFridgeItems,
  takeFridgeItem,
  removeOutOfStockFridgeItem,
} = require('../controllers/fridgeController');

const router = express.Router();

router.get('/', getFridgeItems);
router.post('/:id/take', takeFridgeItem);
router.delete('/:id', removeOutOfStockFridgeItem);

module.exports = router;
