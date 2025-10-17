const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { query } = require('../config/database');

const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, street, city, postalCode } = req.body;

    // Provjera da li korisnik već postoji
    const existingUser = await query('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser.length > 0) {
      return res.status(400).json({ message: 'Korisnik sa ovom email adresom već postoji' });
    }

    // Hashiranje lozinke
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Kreiranje novog korisnika
    const userId = uuidv4();
    await query(
      'INSERT INTO users (id, first_name, last_name, email, password, street, city, postal_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [userId, firstName, lastName, email, hashedPassword, street, city, postalCode]
    );

    // Generisanje tokena
    const token = jwt.sign({ id: userId, email }, process.env.JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      message: 'Korisnik uspješno registrovan',
      token,
      user: {
        id: userId,
        firstName,
        lastName,
        email
      }
    });
  } catch (error) {
    console.error('Greška pri registraciji:', error);
    res.status(500).json({ message: 'Greška pri registraciji korisnika' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Provjera korisnika
    const users = await query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Neispravni kredencijali' });
    }

    const user = users[0];

    // Provjera lozinke
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Neispravni kredencijali' });
    }

    // Generisanje tokena
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Uspješna prijava',
      token,
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Greška pri prijavi:', error);
    res.status(500).json({ message: 'Greška pri prijavi korisnika' });
  }
};

module.exports = {
  register,
  login
};
