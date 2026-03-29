/**
 * Database Initialization Script
 * Boundless Moments Photography Portfolio
 * 
 * Run this script to set up the database:
 * node database/init.js
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Database configuration
const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'boundless_moments',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres'
});

async function initializeDatabase() {
    const client = await pool.connect();
    
    try {
        console.log('🚀 Starting database initialization...\n');
        
        // Read and execute schema SQL
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');
        
        console.log('📋 Executing schema...');
        await client.query(schemaSql);
        console.log('✅ Schema created successfully!\n');
        
        // Update admin password with proper bcrypt hash
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        
        await client.query(
            'UPDATE admin_users SET password_hash = $1 WHERE username = $2',
            [hashedPassword, 'admin']
        );
        console.log('🔐 Admin password hashed and updated!\n');
        
        // Verify tables created
        const tablesResult = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            ORDER BY table_name
        `);
        
        console.log('📊 Tables created:');
        tablesResult.rows.forEach(row => {
            console.log(`   • ${row.table_name}`);
        });
        
        // Count records in each table
        console.log('\n📈 Initial data:');
        const tables = ['admin_users', 'portfolio_items', 'gallery_images', 'messages', 'services', 'testimonials', 'site_settings'];
        
        for (const table of tables) {
            const countResult = await client.query(`SELECT COUNT(*) FROM ${table}`);
            console.log(`   • ${table}: ${countResult.rows[0].count} records`);
        }
        
        console.log('\n✨ Database initialization completed successfully!');
        console.log('\n📌 Default Admin Credentials:');
        console.log(`   Username: admin`);
        console.log(`   Password: ${adminPassword}`);
        console.log('\n⚠️  Please change these credentials in production!\n');
        
    } catch (error) {
        console.error('❌ Error initializing database:', error.message);
        throw error;
    } finally {
        client.release();
        await pool.end();
    }
}

// Run initialization
initializeDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
