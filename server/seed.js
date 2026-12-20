require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

const products = [
  { name: "AeroGlide 1", tagline: "Daily road runner", price: 3499, weight: 210, category: "Running", colors: ["#ff5a36", "#1b1b1f"], badge: "Bestseller" },
  { name: "FeatherFlex Pro", tagline: "Race-day speed", price: 4999, weight: 185, category: "Running", colors: ["#2fd6a3", "#10231f"], badge: "New" },
  { name: "CloudSprint", tagline: "Soft landing, fast toe-off", price: 3999, weight: 225, category: "Training", colors: ["#4f6bff", "#141a3a"], badge: "" },
  { name: "AirKnit Lite", tagline: "Breathable all-day comfort", price: 2999, weight: 198, category: "Walking", colors: ["#ffc83d", "#2a2310"], badge: "" },
  { name: "Volt Trainer", tagline: "Gym to street", price: 3299, weight: 240, category: "Training", colors: ["#b45cff", "#1d1230"], badge: "" },
  { name: "Zephyr Racer", tagline: "Ultra-light tempo shoe", price: 5499, weight: 170, category: "Running", colors: ["#ff3d7f", "#2b0f1a"], badge: "Lightest" },
  { name: "Tempo Nova", tagline: "Explosive interval sessions", price: 4599, weight: 205, category: "Running", colors: ["#ff7a59", "#622016"], badge: "Hot" },
  { name: "Urban Drift", tagline: "Everyday comfort, city ready", price: 2799, weight: 230, category: "Lifestyle", colors: ["#50a7ff", "#14283d"], badge: "" },
  { name: "Core Motion", tagline: "Stable support for strength days", price: 3699, weight: 248, category: "Training", colors: ["#56cfc1", "#183a36"], badge: "Stable" },
  { name: "Night Pace", tagline: "Reflective evening runs", price: 4299, weight: 192, category: "Running", colors: ["#343a72", "#ffb627"], badge: "New" },
  { name: "Sand Walk", tagline: "Lightweight weekend explorer", price: 3199, weight: 218, category: "Walking", colors: ["#e8b86d", "#4b3822"], badge: "" },
  { name: "Pulse Court", tagline: "Quick cuts and lateral control", price: 3899, weight: 260, category: "Court", colors: ["#25b2df", "#12333f"], badge: "" },
  { name: "Terra Sprint", tagline: "Grippy trail-inspired speed", price: 4699, weight: 235, category: "Outdoor", colors: ["#75bb57", "#263f20"], badge: "Trail" },
  { name: "Mono Street", tagline: "Minimal style, maximum comfort", price: 2899, weight: 220, category: "Lifestyle", colors: ["#d9d9d4", "#252525"], badge: "" },
  { name: "Infinity X", tagline: "Premium cushioning for long runs", price: 5999, weight: 202, category: "Running", colors: ["#9d66e8", "#2d173f"], badge: "Premium" },
];

const shoeImages = [
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=900&q=85",
];

products.forEach((product, index) => {
  product.brand = "SwiftStep";
  product.image = shoeImages[index % shoeImages.length];
});

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/swiftstep");
    await Product.bulkWrite(
      products.map((product) => ({
        updateOne: {
          filter: { name: product.name },
          update: { $set: product },
          upsert: true,
        },
      }))
    );
    console.log(`${products.length} products seeded or refreshed`);
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
