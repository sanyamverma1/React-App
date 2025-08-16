const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose
  .connect("mongodb://127.0.0.1:27017/formdata", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log(" MongoDB connected"))
  .catch((err) => console.error(" MongoDB connection error:", err));

// Schema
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
    console.error(" Error saving to MongoDB:", err);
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

    res.json({ message: " Record updated", updatedRecord });
  } catch (err) {
    console.error(" Error updating record:", err);
    res.status(500).json({ error: "Failed to update record" });
  }
});

// DELETE record
app.delete("/api/data/:id", async (req, res) => {
  try {
    const deletedRecord = await FormData.findByIdAndDelete(req.params.id);
    if (!deletedRecord)
      return res.status(404).json({ error: "Record not found" });

    res.json({ message: " Record deleted" });
  } catch (err) {
    console.error(" Error deleting record:", err);
    res.status(500).json({ error: "Failed to delete record" });
  }
});

// Server start
app.listen(5000, () => {
  console.log(" Server running on port 5000");
});
