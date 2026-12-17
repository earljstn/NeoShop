const { promiseDb } = require("../config/db");

const getCustomerOrders = async (userId) => {
  const [rows] = await promiseDb.query(
    `SELECT o.order_id, o.order_date, o.status,
            oi.product_id, oi.quantity,
            oi.price_at_purchase AS price,
            p.product_name
     FROM orders o
     JOIN order_items oi ON o.order_id = oi.order_id
     JOIN products p ON oi.product_id = p.product_id
     WHERE o.user_id = ?
     ORDER BY o.order_date DESC, o.order_id DESC`,
    [userId],
  );

  return rows;
};

const getAllOrders = async () => {
  const [rows] = await promiseDb.query(
    `SELECT o.order_id, o.user_id, u.username,
            o.order_date, o.status,
            oi.product_id, oi.quantity,
            oi.price_at_purchase AS price,
            p.product_name
     FROM orders o
     JOIN users u ON o.user_id = u.user_id
     JOIN order_items oi ON o.order_id = oi.order_id
     JOIN products p ON oi.product_id = p.product_id
     ORDER BY o.order_date DESC, o.order_id DESC`,
  );

  return rows;
};

const checkout = async (userId) => {
  const connection = await promiseDb.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    const [items] = await connection.query(
      `SELECT c.product_id, c.quantity, p.price
       FROM cart_items c
       JOIN products p ON c.product_id = p.product_id
       WHERE c.user_id = ? AND p.is_active = 1
       FOR UPDATE`,
      [userId],
    );

    if (!items.length) {
      const error = new Error("Your cart is empty.");
      error.status = 400;
      throw error;
    }

    const totalAmount = items.reduce(
      (total, item) => total + Number(item.price) * Number(item.quantity),
      0,
    );

    const [orderResult] = await connection.query(
      `INSERT INTO orders (user_id, total_amount, order_date, status)
       VALUES (?, ?, NOW(), 'Ordered')`,
      [userId, totalAmount],
    );

    const orderId = orderResult.insertId;

    for (const item of items) {
      await connection.query(
        `INSERT INTO order_items
         (order_id, product_id, quantity, price_at_purchase)
         VALUES (?, ?, ?, ?)`,
        [orderId, item.product_id, item.quantity, item.price],
      );
    }

    await connection.query("DELETE FROM cart_items WHERE user_id = ?", [
      userId,
    ]);

    await connection.commit();
    transactionStarted = false;

    return { orderId, totalAmount };
  } catch (error) {
    if (transactionStarted) {
      await connection.rollback();
    }

    throw error;
  } finally {
    connection.release();
  }
};

const cancel = async (orderId, userId) => {
  const [result] = await promiseDb.query(
    `UPDATE orders
     SET status = 'Cancelled'
     WHERE order_id = ? AND user_id = ? AND status = 'Ordered'`,
    [orderId, userId],
  );

  return result;
};

const updateStatus = async (orderId, status) => {
  const [result] = await promiseDb.query(
    "UPDATE orders SET status = ? WHERE order_id = ?",
    [status, orderId],
  );

  return result;
};

const deleteOrder = async (orderId) => {
  const connection = await promiseDb.getConnection();

  try {
    await connection.beginTransaction();

    const [orders] = await connection.query(
      "SELECT order_id FROM orders WHERE order_id = ? FOR UPDATE",
      [orderId],
    );

    if (!orders.length) {
      await connection.rollback();
      return false;
    }

    await connection.query("DELETE FROM order_items WHERE order_id = ?", [
      orderId,
    ]);

    await connection.query("DELETE FROM orders WHERE order_id = ?", [orderId]);

    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = {
  getCustomerOrders,
  getAllOrders,
  checkout,
  cancel,
  updateStatus,
  deleteOrder,
};
