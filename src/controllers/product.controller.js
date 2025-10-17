const { query } = require('../config/database');

const getAllProducts = async (req, res) => {
  try {
    let { page = 1, limit = 10, category, search, sort = 'name' } = req.query;
    
    // Konvertujemo u brojeve
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const offsetNum = (pageNum - 1) * limitNum;
    
    let sqlQuery = 'SELECT * FROM products';
    let params = [];

    // Filtriranje po kategoriji i pretrazi
    const conditions = [];
    if (category) {
      conditions.push('category = ?');
      params.push(category);
    }
    if (search) {
      conditions.push('(name LIKE ? OR description LIKE ?)');
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    if (conditions.length > 0) {
      sqlQuery += ' WHERE ' + conditions.join(' AND ');
    }

    // Prvo dohvatamo ukupan broj proizvoda
    const countQuery = sqlQuery.replace('SELECT *', 'SELECT COUNT(*) as total');
    const [countResult] = await query(countQuery, params);
    const total = countResult.total;

    // Dodajemo sort i limit za glavni upit
    sqlQuery += ` ORDER BY ${sort} ASC LIMIT ${limitNum} OFFSET ${offsetNum}`;

    // Dohvatamo proizvode
    const products = await query(sqlQuery, params);

    res.json({
      products,
      currentPage: pageNum,
      totalPages: Math.ceil(total / limitNum),
      totalProducts: total,
      itemsPerPage: limitNum
    });
  } catch (error) {
    console.error('Greška pri dohvatanju proizvoda:', error);
    res.status(500).json({ 
      message: 'Greška pri dohvatanju proizvoda',
      error: error.message,
      stack: error.stack 
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const products = await query('SELECT * FROM products WHERE id = ?', [id]);
    
    if (products.length === 0) {
      return res.status(404).json({ message: 'Proizvod nije pronađen' });
    }

    res.json(products[0]);
  } catch (error) {
    console.error('Greška pri dohvatanju proizvoda:', error);
    res.status(500).json({ message: 'Greška pri dohvatanju proizvoda' });
  }
};

const getProductCategories = async (req, res) => {
  try {
    const categories = await query('SELECT DISTINCT category FROM products ORDER BY category');
    res.json(categories.map(cat => cat.category));
  } catch (error) {
    console.error('Greška pri dohvatanju kategorija:', error);
    res.status(500).json({ message: 'Greška pri dohvatanju kategorija' });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  getProductCategories
};