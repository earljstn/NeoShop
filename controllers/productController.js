const ProductModel = require("../models/ProductModel");

const getProducts = async (req, res) => {
  try {
    const products = await ProductModel.getActiveProducts();
    res.json(products);
  } catch (err) {
    console.error("Product retrieval error:", err);
    res.status(500).json({ message: "Unable to retrieve products." });
  }
};

module.exports = { getProducts };
