const { query } = require('../config/database');

const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const users = await query(
      'SELECT id, first_name, last_name, email, role, street, city, postal_code FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'Korisnik nije pronađen' });
    }

    const user = users[0];
    
    res.json({
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        role: user.role,
        street: user.street,
        city: user.city,
        postalCode: user.postal_code
      }
    });
  } catch (error) {
    console.error('Greška pri dohvatanju profila:', error);
    res.status(500).json({ message: 'Greška pri dohvatanju korisničkog profila' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { firstName, lastName, street, city, postalCode } = req.body;

    await query(
      'UPDATE users SET first_name = ?, last_name = ?, street = ?, city = ?, postal_code = ? WHERE id = ?',
      [firstName, lastName, street, city, postalCode, userId]
    );

    res.json({
      message: 'Profil uspješno ažuriran',
      user: {
        id: userId,
        firstName,
        lastName,
        street,
        city,
        postalCode
      }
    });
  } catch (error) {
    console.error('Greška pri ažuriranju profila:', error);
    res.status(500).json({ message: 'Greška pri ažuriranju korisničkog profila' });
  }
};

module.exports = {
  getProfile,
  updateProfile
};
