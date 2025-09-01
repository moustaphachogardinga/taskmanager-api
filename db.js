require('dotenv').config();  // Charge les variables depuis .env
const { Pool } = require('pg');

// Crée un pool de connexions PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

module.exports = pool;  // On exporte le pool pour l'utiliser dans le reste du projet
