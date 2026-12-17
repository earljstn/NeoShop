const { promiseDb } = require("../config/db");

const getByUserId = async (userId) => {
  const [rows] = await promiseDb.query(
    `SELECT c.product_id, c.quantity, p.product_name, p.price, p.image_url
     FROM cart_items c
     JOIN products p ON c.product_id = p.product_id
     WHERE c.user_id = ? AND p.is_active = 1
     ORDER BY c.cart_item_id`,
    [userId],
  );

  return rows;
};

const add = async (userId, productId, quantity) => {
  await promiseDb.query(
    `INSERT INTO cart_items (user_id, product_id, quantity)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
    [userId, productId, quantity],
  );
};

const update = async (userId, productId, quantity) => {
  if (quantity === 0) {
    const [result] = await promiseDb.query(
      "DELETE FROM cart_items WHERE user_id = ? AND product_id = ?",
      [userId, productId],
    );

    return result;
  }

  const [result] = await promiseDb.query(
    "UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?",
    [quantity, userId, productId],
  );

  return result;
};

const remove = async (userId, productId) => {
  const [result] = await promiseDb.query(
    "DELETE FROM cart_items WHERE user_id = ? AND product_id = ?",
    [userId, productId],
  );

  return result;
};

module.exports = { getByUserId, add, update, remove };
