require('dotenv').config();
const { getDatabase } = require('@netlify/database');
const bcrypt = require('bcrypt');

// Run with `netlify dev:exec node seed.js` so the Netlify Database connection is available
const pool = getDatabase().pool;

async function seed() {
  try {
    console.log('Seeding fresh admin account...');
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('password123', salt);

    await pool.query('DELETE FROM users');
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'ADMIN')`,
      ['Super Admin', 'admin@chickennation.com', hash]
    );

    console.log('Admin seeded successfully! Email: admin@chickennation.com | Password: password123');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seed();