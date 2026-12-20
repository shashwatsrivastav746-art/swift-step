const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    brand: { type: String, required: true, default: "SwiftStep", trim: true, maxlength: 60 },
    tagline: { type: String, default: "", trim: true, maxlength: 160 },
    price: { type: Number, required: true, min: 0.01 },
    weight: { type: Number, required: true, min: 1 }, // grams
    category: { type: String, default: "Running", trim: true, maxlength: 40 },
    colors: { type: [String], default: ["#ff5a36", "#1b1b1f"] }, // [main, accent]
    badge: { type: String, default: "", trim: true, maxlength: 40 },
    image: { type: String, default: "", trim: true, maxlength: 2048 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
