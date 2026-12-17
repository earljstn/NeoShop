const { promiseDb } = require("../config/db");

const findByUsername = async (username) => {
  const [rows] = await promiseDb.query(
    `SELECT user_id, username, password_hash, role
     FROM users
     WHERE username = ?
     LIMIT 1`,
    [username],
  );

  return rows[0] || null;
};

const create = async (username, passwordHash) => {
  const [result] = await promiseDb.query(
    "INSERT INTO users (username, password_hash, role) VALUES (?, ?, 'user')",
    [username, passwordHash],
  );

  return result.insertId;
};

module.exports = { findByUsername, create };
