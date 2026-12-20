import { DurableObject } from "cloudflare:workers";
import { Hono } from "hono";
import { cors } from "hono/cors";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Cart from "./models/Cart.js";
import Product from "./models/Product.js";
import User from "./models/User.js";

const app = new Hono();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.use(
  "*",
  cors({
    origin: (origin, context) =>
      origin === (context.env.CLIENT_URL || "http://localhost:5173") ? origin : "",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    maxAge: 600,
  })
);

app.use("*", async (context, next) => {
  const path = context.req.path;
  if (
    !path.startsWith("/api/") ||
    path === "/api/health" ||
    context.req.method === "OPTIONS"
  ) {
    return next();
  }
  if (!context.env.MONGO_URI || !context.env.JWT_SECRET) {
    return context.json({ message: "Server configuration missing" }, 503);
  }
  await context.env.ensureMongoConnection();
  await next();
});

app.onError((error, context) => {
  console.error(error);
  return context.json({ message: "Server error" }, 500);
});

app.notFound((context) => context.json({ message: "Route nahi mila" }, 404));

async function readJsonBody(context) {
  try {
    const body = await context.req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return { error: context.json({ message: "JSON body valid nahi hai" }, 400) };
    }
    return { body };
  } catch {
    return { error: context.json({ message: "JSON body valid nahi hai" }, 400) };
  }
}

function publicUser(user) {
  return { id: String(user._id), name: user.name, email: user.email };
}

function signToken(id, env) {
  if (!env.JWT_SECRET) throw new Error("JWT_SECRET is not configured");
  return jwt.sign({ id: String(id) }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN || "7d",
  });
}

async function protect(context, next) {
  const header = context.req.header("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return context.json({ message: "Login zaruri hai" }, 401);
  if (!context.env.JWT_SECRET) {
    return context.json({ message: "Server configuration missing" }, 503);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, context.env.JWT_SECRET);
  } catch {
    return context.json({ message: "Token invalid ya expire ho gaya" }, 401);
  }

  if (!decoded || typeof decoded !== "object" || !mongoose.isValidObjectId(decoded.id)) {
    return context.json({ message: "Token invalid ya expire ho gaya" }, 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) return context.json({ message: "User nahi mila" }, 401);

  context.set("user", user);
  await next();
}

app.get("/api/health", (context) => context.json({ ok: true }));

app.post("/api/auth/signup", async (context) => {
  const parsed = await readJsonBody(context);
  if (parsed.error) return parsed.error;

  const name = String(parsed.body.name || "").trim();
  const email = String(parsed.body.email || "").trim().toLowerCase();
  const password = String(parsed.body.password || "");

  if (!name || !email || !password) {
    return context.json({ message: "Saari fields bharo" }, 400);
  }
  if (!EMAIL_RE.test(email)) {
    return context.json({ message: "Valid email daalo" }, 400);
  }
  if (password.length < 6) {
    return context.json({ message: "Password kam se kam 6 characters ka ho" }, 400);
  }

  if (await User.findOne({ email })) {
    return context.json({ message: "Is email se account already hai" }, 409);
  }

  let user;
  try {
    user = await User.create({ name, email, password });
  } catch (error) {
    if (error.code === 11000) {
      return context.json({ message: "Is email se account already hai" }, 409);
    }
    throw error;
  }

  return context.json(
    { token: signToken(user._id, context.env), user: publicUser(user) },
    201
  );
});

app.post("/api/auth/login", async (context) => {
  const parsed = await readJsonBody(context);
  if (parsed.error) return parsed.error;

  const email = String(parsed.body.email || "").trim().toLowerCase();
  const password = String(parsed.body.password || "");
  if (!email || !password) {
    return context.json({ message: "Email aur password daalo" }, 400);
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return context.json({ message: "Email ya password galat hai" }, 401);
  }

  return context.json({ token: signToken(user._id, context.env), user: publicUser(user) });
});

app.get("/api/auth/me", protect, (context) =>
  context.json({ user: publicUser(context.get("user")) })
);

app.get("/api/products/:productId", async (context) => {
  const { productId } = context.req.param();
  if (!mongoose.isValidObjectId(productId)) {
    return context.json({ message: "Product ID valid nahi hai" }, 400);
  }

  const product = await Product.findById(productId);
  if (!product) return context.json({ message: "Shoe nahi mila" }, 404);
  return context.json({ product });
});

app.get("/api/products", async (context) => {
  const products = await Product.find().sort({ createdAt: -1 });
  return context.json({ products });
});

app.post("/api/products", protect, async (context) => {
  const parsed = await readJsonBody(context);
  if (parsed.error) return parsed.error;

  const name = String(parsed.body.name || "").trim();
  const brand = String(parsed.body.brand || "").trim();
  const tagline = String(parsed.body.tagline || "").trim();
  const category = String(parsed.body.category || "").trim();
  const badge = String(parsed.body.badge || "").trim();
  const image = String(parsed.body.image || "").trim();
  const price = Number(parsed.body.price);
  const weight = Number(parsed.body.weight);
  const colors =
    parsed.body.colors === undefined
      ? ["#ff5a36", "#1b1b1f"]
      : parsed.body.colors;

  if (!name || name.length > 100) {
    return context.json(
      { message: "Shoe name zaruri hai (100 characters tak)" },
      400
    );
  }
  if (!brand) return context.json({ message: "Shoe brand zaruri hai" }, 400);
  if (
    brand.length > 60 ||
    tagline.length > 160 ||
    category.length > 40 ||
    badge.length > 40 ||
    image.length > 2048
  ) {
    return context.json({ message: "Shoe details ki length bahut zyada hai" }, 400);
  }
  if (!Number.isFinite(price) || price <= 0) {
    return context.json({ message: "Valid price daalo" }, 400);
  }
  if (!Number.isInteger(weight) || weight < 1) {
    return context.json(
      { message: "Weight grams me positive whole number hona chahiye" },
      400
    );
  }
  if (
    !Array.isArray(colors) ||
    colors.length !== 2 ||
    colors.some((color) => typeof color !== "string" || !/^#[0-9a-f]{6}$/i.test(color))
  ) {
    return context.json({ message: "Dono colors valid hex colors hone chahiye" }, 400);
  }
  if (image) {
    try {
      const imageUrl = new URL(image);
      if (imageUrl.protocol !== "http:" && imageUrl.protocol !== "https:") {
        throw new Error("Unsupported image URL protocol");
      }
    } catch {
      return context.json({ message: "Image ke liye valid http(s) URL daalo" }, 400);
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
    createdBy: context.get("user")._id,
  });

  return context.json({ product }, 201);
});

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
    (total, order) =>
      total + order.items.reduce((orderTotal, item) => orderTotal + item.quantity, 0),
    0
  );

  return { items, orders, count, purchasedCount };
}

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (cart) return cart;

  try {
    return await Cart.create({ user: userId });
  } catch (error) {
    if (error.code !== 11000) throw error;
    cart = await Cart.findOne({ user: userId });
    if (!cart) throw error;
    return cart;
  }
}

function isProductId(value) {
  return (
    typeof value === "string" &&
    /^[a-f\d]{24}$/i.test(value) &&
    mongoose.isValidObjectId(value)
  );
}

app.get("/api/cart", protect, async (context) => {
  const cart = await Cart.findOne({ user: context.get("user")._id }).populate(
    "items.product"
  );
  return context.json(serializeCart(cart));
});

app.post("/api/cart/items", protect, async (context) => {
  const parsed = await readJsonBody(context);
  if (parsed.error) return parsed.error;

  const productId = String(parsed.body.productId || "");
  if (!isProductId(productId)) {
    return context.json({ message: "Valid shoe select karo" }, 400);
  }

  const product = await Product.findById(productId).select("_id");
  if (!product) return context.json({ message: "Shoe nahi mila" }, 404);

  const cart = await getOrCreateCart(context.get("user")._id);
  const item = cart.items.find((entry) => String(entry.product) === productId);
  if (item) {
    if (item.quantity >= 99) {
      return context.json(
        { message: "Ek shoe ke liye maximum quantity 99 hai" },
        400
      );
    }
    item.quantity += 1;
  } else {
    cart.items.push({ product: product._id, quantity: 1 });
  }

  await cart.save();
  await cart.populate("items.product");
  return context.json(serializeCart(cart));
});

app.put("/api/cart/merge", protect, async (context) => {
  const parsed = await readJsonBody(context);
  if (parsed.error) return parsed.error;
  const incomingItems = parsed.body.items;
  if (!Array.isArray(incomingItems) || incomingItems.length > 100) {
    return context.json({ message: "Cart items ki list valid nahi hai" }, 400);
  }

  const incoming = new Map();
  for (const item of incomingItems) {
    if (!item || typeof item !== "object") {
      return context.json({ message: "Cart me invalid shoe ya quantity hai" }, 400);
    }
    const productId = String(item.productId || "");
    const quantity = Number(item.quantity);
    if (!isProductId(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return context.json({ message: "Cart me invalid shoe ya quantity hai" }, 400);
    }
    const total = (incoming.get(productId) || 0) + quantity;
    if (total > 99) {
      return context.json(
        { message: "Ek shoe ke liye maximum quantity 99 hai" },
        400
      );
    }
    incoming.set(productId, total);
  }

  const productIds = [...incoming.keys()];
  const products = await Product.find({ _id: { $in: productIds } }).select("_id");
  if (products.length !== productIds.length) {
    return context.json(
      { message: "Cart me kuch shoes ab available nahi hain" },
      400
    );
  }

  const cart = await getOrCreateCart(context.get("user")._id);
  for (const [productId, quantity] of incoming) {
    const existing = cart.items.find((item) => String(item.product) === productId);
    if (existing) {
      if (existing.quantity + quantity > 99) {
        return context.json(
          { message: "Ek shoe ke liye maximum quantity 99 hai" },
          400
        );
      }
      existing.quantity += quantity;
    } else {
      cart.items.push({ product: productId, quantity });
    }
  }

  await cart.save();
  await cart.populate("items.product");
  return context.json(serializeCart(cart));
});

app.delete("/api/cart/items/:productId", protect, async (context) => {
  const { productId } = context.req.param();
  if (!isProductId(productId)) {
    return context.json({ message: "Valid shoe select karo" }, 400);
  }

  const cart = await Cart.findOne({ user: context.get("user")._id });
  if (!cart) return context.json(serializeCart(null));

  cart.items = cart.items.filter((item) => String(item.product) !== productId);
  await cart.save();
  await cart.populate("items.product");
  return context.json(serializeCart(cart));
});

app.post("/api/cart/checkout", protect, async (context) => {
  const cart = await Cart.findOne({ user: context.get("user")._id }).populate(
    "items.product"
  );
  if (!cart || cart.items.length === 0) {
    return context.json(
      { message: "Order place karne se pehle cart me shoe add karo" },
      400
    );
  }
  if (cart.items.some((item) => !item.product)) {
    return context.json(
      { message: "Cart me kuch shoes ab available nahi hain" },
      409
    );
  }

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
  const total = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  cart.orders.push({ items: orderItems, total });
  cart.items = [];
  await cart.save();

  const response = serializeCart(cart);
  return context.json(
    {
      ...response,
      order: response.orders[response.orders.length - 1],
    },
    201
  );
});

class MongoConnection extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.connectionPromise = null;
  }

  async ensureConnected() {
    if (mongoose.connection.readyState === 1) return;
    if (!this.env.MONGO_URI) throw new Error("MONGO_URI is not configured");

    if (!this.connectionPromise) {
      this.connectionPromise = mongoose
        .connect(this.env.MONGO_URI, {
          maxPoolSize: 1,
          minPoolSize: 0,
          serverSelectionTimeoutMS: 10000,
          maxIdleTimeMS: 20000,
        })
        .catch((error) => {
          this.connectionPromise = null;
          throw error;
        });
    }
    await this.connectionPromise;
  }

  async fetch(request) {
    const env = {
      MONGO_URI: this.env.MONGO_URI,
      JWT_SECRET: this.env.JWT_SECRET,
      JWT_EXPIRES_IN: this.env.JWT_EXPIRES_IN,
      CLIENT_URL: this.env.CLIENT_URL,
      ensureMongoConnection: () => this.ensureConnected(),
    };
    return app.fetch(request, env);
  }
}

export default {
  async fetch(request, env) {
    const id = env.MONGO_CONNECTION.idFromName("swiftstep-mongodb");
    const connection = env.MONGO_CONNECTION.get(id);
    return connection.fetch(request);
  },
};

export { MongoConnection };
