const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const protect = require("../middleware/auth");

const router = express.Router();

// GET /api/products/:productId  (public)
router.get("/:productId", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.productId))
      return res.status(400).json({ message: "Product ID valid nahi hai" });

    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ message: "Shoe nahi mila" });
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

// GET /api/products  (public)
router.get("/", async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ products });
  } catch (err) {
    next(err);
  }
});

// POST /api/products  (authenticated)
router.post("/", protect, async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const brand = String(req.body.brand || "").trim();
    const tagline = String(req.body.tagline || "").trim();
    const category = String(req.body.category || "").trim();
    const badge = String(req.body.badge || "").trim();
    const image = String(req.body.image || "").trim();
    const price = Number(req.body.price);
    const weight = Number(req.body.weight);
    const colors = req.body.colors === undefined
      ? ["#ff5a36", "#1b1b1f"]
      : req.body.colors;

    if (!name || name.length > 100)
      return res.status(400).json({ message: "Shoe name zaruri hai (100 characters tak)" });
    if (!brand)
      return res.status(400).json({ message: "Shoe brand zaruri hai" });
    if (
      brand.length > 60 ||
      tagline.length > 160 ||
      category.length > 40 ||
      badge.length > 40 ||
      image.length > 2048
    )
      return res.status(400).json({ message: "Shoe details ki length bahut zyada hai" });
    if (!Number.isFinite(price) || price <= 0)
      return res.status(400).json({ message: "Valid price daalo" });
    if (!Number.isInteger(weight) || weight < 1)
      return res.status(400).json({ message: "Weight grams me positive whole number hona chahiye" });
    if (
      !Array.isArray(colors) ||
      colors.length !== 2 ||
      colors.some((color) => typeof color !== "string" || !/^#[0-9a-f]{6}$/i.test(color))
    )
      return res.status(400).json({ message: "Dono colors valid hex colors hone chahiye" });
    if (image) {
      try {
        const imageUrl = new URL(image);
        if (imageUrl.protocol !== "http:" && imageUrl.protocol !== "https:")
          throw new Error("Unsupported image URL protocol");
      } catch {
        return res.status(400).json({ message: "Image ke liye valid http(s) URL daalo" });
      }
    }

    const product = await Product.create({
      name,
      brand,
      tagline,
      price,
      weight,
      category: category || "Running",
      colors,
      badge,
      image,
      createdBy: req.user._id,
    });

    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
