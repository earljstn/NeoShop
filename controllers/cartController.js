const CartModel = require("../models/CartModel");
const ProductModel = require("../models/ProductModel");

const getCart = async (req, res) => {
  try {
    const items = await CartModel.getByUserId(req.session.user.id);
    res.json(items);
  } catch (err) {
    console.error("Cart retrieval error:", err);
    res.status(500).json({ message: "Unable to retrieve cart." });
  }
};

const addToCart = async (req, res) => {
  try {
    const productId = Number(req.body.productId);
    const quantity = Number(req.body.quantity || 1);

    if (
      !Number.isInteger(productId) ||
      productId <= 0 ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({ message: "Invalid product or quantity." });
    }

    const product = await ProductModel.findActiveById(productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    await CartModel.add(req.session.user.id, productId, quantity);

    res.json({ message: "Cart updated successfully." });
  } catch (err) {
    console.error("Add to cart error:", err);
    res.status(500).json({ message: "Unable to add product to cart." });
  }
};

const updateCart = async (req, res) => {
  try {
    const productId = Number(req.params.productId);
    const quantity = Number(req.body.quantity);

    if (
      !Number.isInteger(productId) ||
      productId <= 0 ||
      !Number.isInteger(quantity) ||
      quantity < 0
    ) {
      return res.status(400).json({ message: "Invalid quantity." });
    }

    const result = await CartModel.update(
      req.session.user.id,
      productId,
      quantity,
    );

    if (quantity > 0 && !result.affectedRows) {
      return res.status(404).json({ message: "Cart item not found." });
    }

    res.json({ message: "Cart updated successfully." });
  } catch (err) {
    console.error("Cart update error:", err);
    res.status(500).json({ message: "Unable to update cart." });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    await CartModel.remove(req.session.user.id, productId);

    res.json({ message: "Cart item removed." });
  } catch (err) {
    console.error("Cart removal error:", err);
    res.status(500).json({ message: "Unable to remove cart item." });
  }
};

module.exports = { getCart, addToCart, updateCart, removeFromCart };
