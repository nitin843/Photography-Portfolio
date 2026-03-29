/**
 * PostgreSQL Database Configuration
 * Boundless Moments Photography Portfolio
 */

const { Client } = require('pg');
require('dotenv').config();

// Create connection pool
const pool = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'Photographyportfolio',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    // max: 20, // Maximum number of connections
    // idleTimeoutMillis: 30000,
    // connectionTimeoutMillis: 2000,
});

// Test connection


pool.on('error', (err) => {
    console.error('❌ Unexpected error on idle client', err);
    process.exit(-1);
});

// Query helper function
const query = async (text, params) => {
    const start = Date.now();
    try {
        const result = await pool.query(text, params);
        const duration = Date.now() - start;
        console.log('Executed query', { text: text.substring(0, 50), duration, rows: result.rowCount });
        return result;
    } catch (error) {
        console.error('Query error:', error.message);
        throw error;
    }
};

// Get client for transactions
const getClient = async () => {
    const client = await pool.connect();
    const originalQuery = client.query.bind(client);
    const release = client.release.bind(client);

    // Override release to track when clients are returned
    client.release = () => {
        client.release = release;
        return release();
    };

    return client;
};

module.exports = {
    pool,
    query,
    getClient
};
