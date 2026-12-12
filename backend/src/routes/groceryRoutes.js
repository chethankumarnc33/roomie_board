const express = require('express');
const {
  getGroceries,
  createGrocery,
  updateGrocery,
  deleteGrocery,
} = require('../controllers/groceryController');

const router = express.Router();

router.route('/').get(getGroceries).post(createGrocery);
router.route('/:id').put(updateGrocery).delete(deleteGrocery);

module.exports = router;
