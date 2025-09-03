import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ---------------------- MongoDB Connection ----------------------
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ---------------------- FormData Schema ----------------------
const formSchema = new mongoose.Schema({
  name: String,
  message: String,
  agree: Boolean,
  gender: String,
  role: String,
  age: Number,
  email: String,
  dob: String,
});

const FormData = mongoose.model("FormData", formSchema);

// ---------------------- CRUD Routes ----------------------

// GET all records
app.get("/api/data", async (req, res) => {
  try {
    const records = await FormData.find();
    res.json(records);
  } catch (err) {
    console.error("Fetch error:", err);
    res.status(500).json({ error: "Failed to fetch records" });
  }
});

// POST new record
app.post("/api/data", async (req, res) => {
  try {
    const newRecord = new FormData(req.body);
    const savedRecord = await newRecord.save();
    res.status(200).json({
      message: "Data saved successfully",
      savedRecord,
    });
  } catch (err) {
    console.error("Error saving to MongoDB:", err);
    res.status(500).json({ error: "Failed to save record" });
  }
});

// PUT update record
app.put("/api/data/:id", async (req, res) => {
  try {
    const updatedRecord = await FormData.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedRecord)
      return res.status(404).json({ error: "Record not found" });
    res.json({ message: "Record updated", updatedRecord });
  } catch (err) {
    console.error("Error updating record:", err);
    res.status(500).json({ error: "Failed to update record" });
  }
});

// DELETE record
app.delete("/api/data/:id", async (req, res) => {
  try {
    const deletedRecord = await FormData.findByIdAndDelete(req.params.id);
    if (!deletedRecord)
      return res.status(404).json({ error: "Record not found" });
    res.json({ message: "Record deleted" });
  } catch (err) {
    console.error("Error deleting record:", err);
    res.status(500).json({ error: "Failed to delete record" });
  }
});

// ---------------------- User Schema ----------------------
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  isVerified: { type: Boolean, default: false },
  verificationToken: String,
  resetToken: String,
  resetTokenExpiry: Date,
});

const User = mongoose.model("User", userSchema);

// ---------------------- Nodemailer ----------------------
const transporter = nodemailer.createTransport({
  service: "Gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ---------------------- Auth Routes ----------------------

// Register
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const normalizedEmail = email.toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser)
      return res.status(400).json({ error: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = jwt.sign(
      { email: normalizedEmail },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    const newUser = new User({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      isVerified: false,
      verificationToken,
    });

    console.log("Saving new user:", newUser);
    await newUser.save();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: normalizedEmail,
      subject: "Verify your email",
      html: `<p>Hello ${name},</p>
             <p>Click <a href="${process.env.CLIENT_URL}/verify/${verificationToken}">here</a> to verify your email.</p>`,
    };

    await transporter.sendMail(mailOptions);
    res.json({ message: "Registered! Check your email to verify your account" });
  } catch (err) {
    console.error("Register error:", err);
    if (err.code === 11000) {
      return res.status(400).json({ error: "Email already registered" });
    }
    res.status(500).json({ error: "Server error" });
  }
});

// Verify Email
app.get("/api/auth/verify/:token", async (req, res) => {
  try {
    const user = await User.findOne({ verificationToken: req.params.token });
    if (!user) return res.status(400).send("Invalid token");

    user.isVerified = true;
    user.verificationToken = "";
    await user.save();

    res.send("Email verified! You can now login.");
  } catch (err) {
    console.error("Verify error:", err);
    res.status(500).send("Server error");
  }
});

// Manual Activation
app.post("/api/auth/activate", async (req, res) => {
  try {
    const email = req.body.email.toLowerCase();
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found" });
    if (user.isVerified)
      return res.status(400).json({ error: "Account already activated" });

    user.isVerified = true;
    user.verificationToken = "";
    await user.save();

    res.json({
      message: "Account activated successfully. You can now log in.",
    });
  } catch (err) {
    console.error("Activation error:", err);
    res.status(500).json({ error: "Server error while activating account" });
  }
});

// Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(400).json({ error: "User not found" });
    if (!user.isVerified)
      return res.status(400).json({ error: "Please verify your email first" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    res.json({ message: "Login successful", token });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Forgot Password
app.post("/api/auth/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = email.toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(400).json({ error: "User not found" });

    const resetToken = jwt.sign(
      { email: normalizedEmail },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    user.resetToken = resetToken;
    user.resetTokenExpiry = Date.now() + 3600000;
    await user.save();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: normalizedEmail,
      subject: "Password Reset",
      html: `<p>Hello ${user.name},</p>
             <p>Click <a href="${process.env.CLIENT_URL}/reset-password/${resetToken}">here</a> to reset your password. Link valid for 1 hour.</p>`,
    };

    await transporter.sendMail(mailOptions);
    res.json({ message: "Password reset email sent" });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Reset Password
app.post("/api/auth/reset-password/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: Date.now() },
    });
    if (!user) return res.status(400).json({ error: "Invalid or expired token" });

    user.password = await bcrypt.hash(password, 10);
    user.resetToken = "";
    user.resetTokenExpiry = null;
    await user.save();

    res.json({ message: "Password reset successfully" });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ---------------------- Server ----------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
