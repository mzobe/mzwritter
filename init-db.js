const Database = require('better-sqlite3');
const db = new Database('auth.db');

console.log("Resetting database...");

try {
  // Drop existing tables to ensure schema matches exact camelCase requirements
  db.exec(`
      DROP TABLE IF EXISTS session;
      DROP TABLE IF EXISTS account;
      DROP TABLE IF EXISTS verification;
      DROP TABLE IF EXISTS user;
    `);

  // Create tables with camelCase columns (Better Auth defaults)
  db.exec(`
      CREATE TABLE user (
        id TEXT PRIMARY KEY,
        name TEXT,
        email TEXT NOT NULL UNIQUE,
        emailVerified INTEGER, 
        image TEXT,
        createdAt INTEGER,
        updatedAt INTEGER
      );

      CREATE TABLE session (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        token TEXT NOT NULL,
        expiresAt INTEGER NOT NULL,
        ipAddress TEXT,
        userAgent TEXT,
        createdAt INTEGER,
        updatedAt INTEGER,
        FOREIGN KEY (userId) REFERENCES user(id)
      );

      CREATE TABLE account (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        accountId TEXT NOT NULL,
        providerId TEXT NOT NULL,
        accessToken TEXT,
        refreshToken TEXT,
        idToken TEXT,
        accessTokenExpiresAt INTEGER,
        refreshTokenExpiresAt INTEGER,
        scope TEXT,
        password TEXT,
        createdAt INTEGER,
        updatedAt INTEGER,
        FOREIGN KEY (userId) REFERENCES user(id)
      );

      CREATE TABLE verification (
        id TEXT PRIMARY KEY,
        identifier TEXT NOT NULL,
        value TEXT NOT NULL,
        expiresAt INTEGER NOT NULL,
        createdAt INTEGER,
        updatedAt INTEGER
      );
    `);
  console.log("Database initialized with camelCase schema.");
} catch (e) {
  console.error("Error creating tables:", e);
}
