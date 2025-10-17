const { query } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

// Dohvatanje korpe korisnika
const getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    // Prvo pronađi ili kreiraj korpu
    let cart = await findOrCreateCart(userId);

    // Dohvati stavke korpe sa informacijama o proizvodima
    const cartItems = await query(`
      SELECT ci.*, p.name, p.price as current_price, p.image_url, p.quantity as available_quantity
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.cart_id = ?
    `, [cart.id]);

    res.json({
      cart: {
        id: cart.id,
        total: cart.total,
        items: cartItems
      }
    });
  } catch (error) {
    console.error('Greška pri dohvatanju korpe:', error);
    res.status(500).json({ message: 'Greška pri dohvatanju korpe' });
  }
};

// Dodavanje proizvoda u korpu
const addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, quantity } = req.body;

    // Validacija količine
    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: 'Neispravna količina' });
    }

    // Provjeri dostupnost proizvoda
    const [product] = await query('SELECT price, quantity FROM products WHERE id = ?', [productId]);
    if (!product) {
      return res.status(404).json({ message: 'Proizvod nije pronađen' });
    }
    if (product.quantity < quantity) {
      return res.status(400).json({ message: 'Nema dovoljno proizvoda na stanju' });
    }

    // Pronađi ili kreiraj korpu
    let cart = await findOrCreateCart(userId);

    // Provjeri da li proizvod već postoji u korpi
    const [existingItem] = await query(
      'SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?',
      [cart.id, productId]
    );

    if (existingItem) {
      // Ažuriraj količinu ako proizvod već postoji
      const newQuantity = existingItem.quantity + quantity;
      if (product.quantity < newQuantity) {
        return res.status(400).json({ message: 'Nema dovoljno proizvoda na stanju' });
      }

      await query(
        'UPDATE cart_items SET quantity = ?, price = ? WHERE id = ?',
        [newQuantity, product.price, existingItem.id]
      );
    } else {
      // Dodaj novi proizvod u korpu
      await query(
        'INSERT INTO cart_items (id, cart_id, product_id, quantity, price) VALUES (?, ?, ?, ?, ?)',
        [uuidv4(), cart.id, productId, quantity, product.price]
      );
    }

    // Ažuriraj ukupnu cijenu korpe
    await updateCartTotal(cart.id);

    // Dohvati ažuriranu korpu
    cart = await getCartWithItems(cart.id);
    
    res.json({ cart });
  } catch (error) {
    console.error('Greška pri dodavanju u korpu:', error);
    res.status(500).json({ message: 'Greška pri dodavanju u korpu' });
  }
};

// Ažuriranje količine proizvoda u korpi
const updateCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.params;
    const { quantity } = req.body;

    // Validacija količine
    if (!quantity || quantity < 0) {
      return res.status(400).json({ message: 'Neispravna količina' });
    }

    // Pronađi korpu korisnika
    const cart = await findOrCreateCart(userId);

    // Pronađi stavku korpe
    const [cartItem] = await query(`
      SELECT ci.*, p.quantity as available_quantity 
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.id = ? AND ci.cart_id = ?
    `, [itemId, cart.id]);

    if (!cartItem) {
      return res.status(404).json({ message: 'Stavka nije pronađena u korpi' });
    }

    // Provjeri dostupnost
    if (cartItem.available_quantity < quantity) {
      return res.status(400).json({ message: 'Nema dovoljno proizvoda na stanju' });
    }

    if (quantity === 0) {
      // Ukloni proizvod iz korpe
      await query('DELETE FROM cart_items WHERE id = ?', [itemId]);
    } else {
      // Ažuriraj količinu
      await query(
        'UPDATE cart_items SET quantity = ? WHERE id = ?',
        [quantity, itemId]
      );
    }

    // Ažuriraj ukupnu cijenu korpe
    await updateCartTotal(cart.id);

    // Dohvati ažuriranu korpu
    const updatedCart = await getCartWithItems(cart.id);
    
    res.json({ cart: updatedCart });
  } catch (error) {
    console.error('Greška pri ažuriranju korpe:', error);
    res.status(500).json({ message: 'Greška pri ažuriranju korpe' });
  }
};

// Brisanje proizvoda iz korpe
const removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.params;

    // Pronađi korpu korisnika
    const cart = await findOrCreateCart(userId);

    // Provjeri da li stavka postoji u korpi
    const [cartItem] = await query(
      'SELECT * FROM cart_items WHERE id = ? AND cart_id = ?',
      [itemId, cart.id]
    );

    if (!cartItem) {
      return res.status(404).json({ message: 'Stavka nije pronađena u korpi' });
    }

    // Ukloni stavku
    await query('DELETE FROM cart_items WHERE id = ?', [itemId]);

    // Ažuriraj ukupnu cijenu korpe
    await updateCartTotal(cart.id);

    // Dohvati ažuriranu korpu
    const updatedCart = await getCartWithItems(cart.id);
    
    res.json({ cart: updatedCart });
  } catch (error) {
    console.error('Greška pri brisanju iz korpe:', error);
    res.status(500).json({ message: 'Greška pri brisanju iz korpe' });
  }
};

// Pomoćne funkcije
async function findOrCreateCart(userId) {
  const [existingCart] = await query('SELECT * FROM carts WHERE user_id = ?', [userId]);
  
  if (existingCart) {
    return existingCart;
  }

  const cartId = uuidv4();
  await query(
    'INSERT INTO carts (id, user_id, total) VALUES (?, ?, 0)',
    [cartId, userId]
  );

  return { id: cartId, user_id: userId, total: 0 };
}

async function updateCartTotal(cartId) {
  await query(`
    UPDATE carts c
    SET total = (
      SELECT COALESCE(SUM(ci.quantity * ci.price), 0)
      FROM cart_items ci
      WHERE ci.cart_id = ?
    )
    WHERE c.id = ?
  `, [cartId, cartId]);
}

async function getCartWithItems(cartId) {
  const [cart] = await query('SELECT * FROM carts WHERE id = ?', [cartId]);
  const items = await query(`
    SELECT ci.*, p.name, p.price as current_price, p.image_url, p.quantity as available_quantity
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    WHERE ci.cart_id = ?
  `, [cartId]);

  return {
    id: cart.id,
    total: cart.total,
    items
  };
}

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart
};
