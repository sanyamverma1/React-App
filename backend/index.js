import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0"; // Gmail TLS warning bypass

const app = express();
app.use(cors());
app.use(express.json());

// ---------------------- MongoDB Connection ----------------------
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// ---------------------- User Schema ----------------------
const userSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  password: { type: String },
  email_verified_at: { type: Date, default: null },
  verificationToken: String,
  resetToken: String,
  resetTokenExpiry: Date,
});

const User = mongoose.model("User", userSchema);

// ---------------------- Item Schema (CRUD Example) ----------------------
const itemSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  description: String,
  createdAt: { type: Date, default: Date.now },
});

const Item = mongoose.model("Item", itemSchema);

// ---------------------- Nodemailer ----------------------
const transporter = nodemailer.createTransport({
  service: "Gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: { rejectUnauthorized: false },
});

// ---------------------- Helpers ----------------------
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email.toLowerCase());
}

function validatePassword(password) {
  // Must contain uppercase, lowercase, number, min 8 chars
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password);
}

function authMiddleware(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Access denied" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(403).json({ error: "Invalid token" });
  }
}

// ---------------------- Auth Routes ----------------------

// Step 1: Activate Account (placeholder only)
app.post("/api/auth/activate", async (req, res) => {
  try {
    const email = req.body.email?.toLowerCase();
    if (!email) return res.status(400).json({ error: "Email is required" });
    if (!validateEmail(email)) return res.status(400).json({ error: "Invalid email format" });

    let user = await User.findOne({ email });

    // Stop if account already has password
    if (user && user.password) {
      return res.status(400).json({ error: "Email already exists. Use a different email." });
    }

    if (!user) {
      user = new User({ email, email_verified_at: null });
      await user.save();
    }

    res.json({ message: "Proceed to create your account." });
  } catch (err) {
    console.error("Activation error:", err.message);
    res.status(500).json({ error: "Server error while activating account" });
  }
});

// Step 2: Create Account (save password + send verification email)
app.post("/api/auth/create-account", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });
    if (!validatePassword(password)) {
      return res.status(400).json({
        error: "Password must be at least 8 chars, include uppercase, lowercase, and a number",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ error: "Please activate your account first" });
    if (user.password) return res.status(400).json({ error: "Account already created" });

    // Save password
    user.password = await bcrypt.hash(password, 10);

    // Generate verification token
    const verificationToken = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "1d" });
    user.verificationToken = verificationToken;
    await user.save();

    // Send Gmail verification email
    const verifyUrl = `${process.env.CLIENT_URL}/verify/${verificationToken}`;
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Verify your account",
      html: `<p>Hello,</p><p>Click <a href="${verifyUrl}">here</a> to verify your account.</p>`,
    });

    res.json({
      message: `A confirmation email was sent to ${email}. Please check your inbox.`,
    });
  } catch (err) {
    console.error("Create account error:", err.message);
    res.status(500).json({ error: "Server error while creating account" });
  }
});

// Step 3: Verify Email (from inbox link)
app.get("/api/auth/verify/:token", async (req, res) => {
  try {
    const decoded = jwt.verify(req.params.token, process.env.JWT_SECRET);

    const user = await User.findOne({ email: decoded.email, verificationToken: req.params.token });
    if (!user) return res.status(400).send("Invalid or expired token");

    user.email_verified_at = new Date();
    user.verificationToken = "";
    await user.save();

    res.redirect(`${process.env.CLIENT_URL}/login?verified=true`);
  } catch (err) {
    console.error("Verify error:", err.message);
    res.status(400).send("Invalid or expired token");
  }
});

// Step 4: Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ error: "User not found" });
    if (!user.email_verified_at) return res.status(403).json({ error: "Please verify your email first" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.json({ message: "Login successful", token });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ error: "Server error while logging in" });
  }
});

// ---------------------- CRUD Routes ----------------------

// Create Item
app.post("/api/items", authMiddleware, async (req, res) => {
  try {
    const { title, description } = req.body;
    const item = new Item({ userId: req.user.id, title, description });
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: "Error creating item" });
  }
});

// Read Items
app.get("/api/items", authMiddleware, async (req, res) => {
  try {
    const items = await Item.find({ userId: req.user.id });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Error fetching items" });
  }
});

// Update Item
app.put("/api/items/:id", authMiddleware, async (req, res) => {
  try {
    const { title, description } = req.body;
    const updated = await Item.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { title, description },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Item not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Error updating item" });
  }
});

// Delete Item
app.delete("/api/items/:id", authMiddleware, async (req, res) => {
  try {
    const deleted = await Item.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deleted) return res.status(404).json({ error: "Item not found" });
    res.json({ message: "Item deleted" });
  } catch (err) {
    res.status(500).json({ error: "Error deleting item" });
  }
});

// ---------------------- Server ----------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
