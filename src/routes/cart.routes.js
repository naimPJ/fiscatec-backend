const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart
} = require('../controllers/cart.controller');

// Sve rute za korpu zahtijevaju autentifikaciju
router.use(authenticateToken);

// GET /api/cart - dohvati korpu korisnika
router.get('/', getCart);

// POST /api/cart - dodaj proizvod u korpu
router.post('/', addToCart);

// PUT /api/cart/items/:itemId - ažuriraj količinu proizvoda u korpi
router.put('/items/:itemId', updateCartItem);

// DELETE /api/cart/items/:itemId - ukloni proizvod iz korpe
router.delete('/items/:itemId', removeFromCart);

module.exports = router;
