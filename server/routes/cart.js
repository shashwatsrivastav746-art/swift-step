const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const protect = require("../middleware/auth");

const router = express.Router();
router.use(protect);

function serializeCart(cart) {
  const items = (cart?.items || [])
    .filter((item) => item.product)
    .map((item) => ({ ...item.product.toObject(), quantity: item.quantity }));
  const orders = (cart?.orders || []).map((order) => ({
    id: String(order._id),
    createdAt: order.createdAt,
    total: order.total,
    items: order.items.map((item) => ({
      ...item.toObject(),
      productId: String(item.productId),
    })),
  }));
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const purchasedCount = orders.reduce(
    (total, order) => total + order.items.reduce((orderTotal, item) => orderTotal + item.quantity, 0),
    0
  );

  return { items, orders, count, purchasedCount };
}

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (cart) return cart;

  try {
    return await Cart.create({ user: userId });
  } catch (err) {
    if (err.code !== 11000) throw err;
    cart = await Cart.findOne({ user: userId });
    if (!cart) throw err;
    return cart;
  }
}

function isProductId(value) {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value) && mongoose.isValidObjectId(value);
}

router.get("/", async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    res.json(serializeCart(cart));
  } catch (err) {
    next(err);
  }
});

router.post("/items", async (req, res, next) => {
  try {
    const productId = String(req.body.productId || "");
    if (!isProductId(productId))
      return res.status(400).json({ message: "Valid shoe select karo" });

    const product = await Product.findById(productId).select("_id");
    if (!product) return res.status(404).json({ message: "Shoe nahi mila" });

    const cart = await getOrCreateCart(req.user._id);
    const item = cart.items.find((entry) => String(entry.product) === productId);
    if (item) {
      if (item.quantity >= 99)
        return res.status(400).json({ message: "Ek shoe ke liye maximum quantity 99 hai" });
      item.quantity += 1;
    } else {
      cart.items.push({ product: product._id, quantity: 1 });
    }

    await cart.save();
    await cart.populate("items.product");
    res.json(serializeCart(cart));
  } catch (err) {
    next(err);
  }
});

router.put("/merge", async (req, res, next) => {
  try {
    if (!Array.isArray(req.body.items) || req.body.items.length > 100)
      return res.status(400).json({ message: "Cart items ki list valid nahi hai" });

    const incoming = new Map();
    for (const item of req.body.items) {
      const productId = String(item.productId || "");
      const quantity = Number(item.quantity);
      if (!isProductId(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99)
        return res.status(400).json({ message: "Cart me invalid shoe ya quantity hai" });
      const total = (incoming.get(productId) || 0) + quantity;
      if (total > 99)
        return res.status(400).json({ message: "Ek shoe ke liye maximum quantity 99 hai" });
      incoming.set(productId, total);
    }

    const productIds = [...incoming.keys()];
    const products = await Product.find({ _id: { $in: productIds } }).select("_id");
    if (products.length !== productIds.length)
      return res.status(400).json({ message: "Cart me kuch shoes ab available nahi hain" });

    const cart = await getOrCreateCart(req.user._id);
    for (const [productId, quantity] of incoming) {
      const existing = cart.items.find((item) => String(item.product) === productId);
      if (existing) {
        if (existing.quantity + quantity > 99)
          return res.status(400).json({ message: "Ek shoe ke liye maximum quantity 99 hai" });
        existing.quantity += quantity;
      } else {
        cart.items.push({ product: productId, quantity });
      }
    }

    await cart.save();
    await cart.populate("items.product");
    res.json(serializeCart(cart));
  } catch (err) {
    next(err);
  }
});

router.delete("/items/:productId", async (req, res, next) => {
  try {
    if (!isProductId(req.params.productId))
      return res.status(400).json({ message: "Valid shoe select karo" });

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.json(serializeCart(null));

    cart.items = cart.items.filter((item) => String(item.product) !== req.params.productId);
    await cart.save();
    await cart.populate("items.product");
    res.json(serializeCart(cart));
  } catch (err) {
    next(err);
  }
});

router.post("/checkout", async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    if (!cart || cart.items.length === 0)
      return res.status(400).json({ message: "Order place karne se pehle cart me shoe add karo" });
    if (cart.items.some((item) => !item.product))
      return res.status(409).json({ message: "Cart me kuch shoes ab available nahi hain" });

    const orderItems = cart.items.map(({ product, quantity }) => ({
      productId: product._id,
      name: product.name,
      brand: product.brand,
      tagline: product.tagline,
      price: product.price,
      weight: product.weight,
      category: product.category,
      colors: product.colors,
      badge: product.badge,
      image: product.image,
      quantity,
    }));
    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    cart.orders.push({ items: orderItems, total });
    cart.items = [];
    await cart.save();

    const response = serializeCart(cart);
    res.status(201).json({
      ...response,
      order: response.orders[response.orders.length - 1],
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
