const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");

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
    const updatedRecord = await FormData.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!updatedRecord) return res.status(404).json({ error: "Record not found" });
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
    if (!deletedRecord) return res.status(404).json({ error: "Record not found" });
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
});

const User = mongoose.model("User", userSchema);

// ---------------------- Auth Routes ----------------------

// Register
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = Math.random().toString(36).substring(2, 15);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      verificationToken,
    });

    // Email configuration
    const transporter = nodemailer.createTransport({
      service: "Gmail", // Use your email provider
      auth: { user: "YOUR_EMAIL@gmail.com", pass: "YOUR_PASSWORD" },
    });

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
    const user = await User.findOne({ 
      verificationToken: req.params.token });
    if (!user) return res.status(400).send("Invalid token");

    user.isVerified = true;
    user.verificationToken = "";
    await user.save();

    res.send("Email verified! You can now login.");
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) 
      return res.status(400).json({ error: "User not found" });
    if (!user.isVerified) 
      return res.status(400).json({ error: "Please verify your email first" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) 
      return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign
      ({ id: user._id }, 
        "JWT_SECRET_KEY", 
        { expiresIn: "1h" }
      );

    res.json({ token, message: "Login successful" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ---------------------- Server ----------------------
app.listen(5000, () => {
  console.log("Server running on port 5000");
});
