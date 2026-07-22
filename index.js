const express = require("express");
const cors = require("cors");
require("dotenv").config();
const path = require('path');

const connectDB = require("./config/db");

const userRoutes = require("./routes/userRoutes");
const bookRoutes = require("./routes/bookRoutes");
const issueRoutes = require("./routes/issueRoutes");

connectDB();

const app = express();
app.use(cors({
  origin: "*",
  credentials: true
}));
app.use(express.json());


// ✅ Routes
app.use("/", userRoutes);
app.use("/user", userRoutes);
app.use("/", bookRoutes);
app.use("/", issueRoutes);

app.get("/", (req, res) => {
  res.json({ success: true, message: "API running" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});