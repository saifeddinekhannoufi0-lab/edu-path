// backend/src/models/db.js
const mysql = require('mysql2/promise');
require('dotenv').config();

// Création du pool de connexions | Creating the connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10, // Max 10 connexions simultanées | Max 10 simultaneous connections
    queueLimit: 0
});

// Test de la connexion au démarrage | Testing connection on startup
pool.getConnection()
    .then(connection => {
        console.log('[DATABASE] ✅ Connecté à MySQL avec succès | Successfully connected to MySQL');
        connection.release(); // Remettre la connexion dans le pool | Return connection to the pool
    })
    .catch(err => {
        console.error('[DATABASE] ❌ Erreur de connexion | Connection error:', err.message);
    });

module.exports = pool;