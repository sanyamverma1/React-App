import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";

const app = express();
app.use(cors());
app.use(express.json());

// ---------------------- MongoDB Connection ----------------------
mongoose
  .connect("mongodb://127.0.0.1:27017/formdata", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// ---------------------- User Schema ----------------------
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  isVerified: { type: Boolean, default: false },
  verificationToken: String,
  resetToken: String, // for forgot password
  resetTokenExpiry: Date,
});

const User = mongoose.model("User", userSchema);

// ---------------------- Nodemailer Transport ----------------------
const transporter = nodemailer.createTransport({
  service: "Gmail",
  auth: { user: "YOUR_EMAIL@gmail.com", pass: "YOUR_PASSWORD" }, // <-- replace with your credentials
});

// ---------------------- Auth Routes ----------------------

// Register
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const verificationToken = jwt.sign({ email }, "SECRET_KEY", { expiresIn: "1d" });

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      isVerified: false,
      verificationToken,
    });

    await newUser.save();

    const mailOptions = {
      from: "YOUR_EMAIL@gmail.com",
      to: email,
      subject: "Verify your email",
      html: `<p>Hello ${name},</p>
             <p>Click <a href="http://localhost:3000/verify/${verificationToken}">here</a> to verify your email.</p>`,
    };

    await transporter.sendMail(mailOptions);

    res.json({ message: "Registered! Check your email to verify your account" });
  } catch (err) {
    console.error(err);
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
    res.status(500).send("Server error");
  }
});

// Resend verification email
app.post("/api/auth/resend-verify", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found" });
    if (user.isVerified) return res.status(400).json({ error: "Account already verified" });

    const verificationToken = jwt.sign({ email }, "SECRET_KEY", { expiresIn: "1d" });
    user.verificationToken = verificationToken;
    await user.save();

    // Send email
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: { user: "YOUR_EMAIL@gmail.com", pass: "YOUR_PASSWORD" },
    });

    const mailOptions = {
      from: "YOUR_EMAIL@gmail.com",
      to: email,
      subject: "Verify your email",
      html: `<p>Hello ${user.name},</p>
             <p>Click <a href="http://localhost:3000/verify/${verificationToken}">here</a> to verify your email.</p>`,
    };

    await transporter.sendMail(mailOptions);
    res.json({ message: "Verification email resent" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Forgot password
app.post("/api/auth/resend-verify", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found" });

    const resetToken = jwt.sign({ email }, "RESET_KEY", { expiresIn: "1h" });
    user.resetToken = resetToken;
    user.resetTokenExpiry = Date.now() + 3600000; // 1 hour
    await user.save();

    const mailOptions = {
      from: "YOUR_EMAIL@gmail.com",
      to: email,
      subject: "Password Reset",
      html: `<p>Hello ${user.name},</p>
             <p>Click <a href="http://localhost:3000/reset-password/${resetToken}">here</a> to reset your password. The link is valid for 1 hour.</p>`,
    };

    await transporter.sendMail(mailOptions);
    res.json({ message: "Password reset email sent" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Reset password (frontend should call this after user enters new password)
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
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ---------------------- Login ----------------------
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(400).json({ error: "User not found" });
    if (!user.isVerified) return res.status(400).json({ error: "Please verify your email first" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user._id, email: user.email }, "SECRET_KEY", { expiresIn: "1h" });
    res.json({ message: "Login successful", token });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ---------------------- Server ----------------------
app.listen(5000, () => console.log("Server running on port 5000"));
