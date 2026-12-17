const { promiseDb } = require("../config/db");

const getActiveProducts = async () => {
  const [rows] = await promiseDb.query(
    `SELECT product_id, product_name, price, image_url
     FROM products
     WHERE is_active = 1`,
  );

  return rows;
};

const findActiveById = async (productId) => {
  const [rows] = await promiseDb.query(
    "SELECT product_id FROM products WHERE product_id = ? AND is_active = 1",
    [productId],
  );

  return rows[0] || null;
};

module.exports = { getActiveProducts, findActiveById };
