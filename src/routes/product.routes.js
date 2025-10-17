const express = require('express');
const router = express.Router();
const { getAllProducts, getProductById, getProductCategories } = require('../controllers/product.controller');

// GET /api/products - dohvati sve proizvode (sa paginacijom i filtriranjem)
router.get('/', getAllProducts);

// GET /api/products/categories - dohvati sve kategorije
router.get('/categories', getProductCategories);

// GET /api/products/:id - dohvati specifičan proizvod
router.get('/:id', getProductById);

module.exports = router;
