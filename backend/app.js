const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const userRoutes = require("./routes/user");
const bookRoutes = require("./routes/book");
require("dotenv").config();
dotenv.config();

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use("/api/auth", userRoutes);
app.use("/api/books", bookRoutes);

// Servir les images (étape 1.4)
app.use("/images", express.static(path.join(__dirname, "images")));

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

app.get("/health", (req, res) => res.status(200).json({ ok: true }));

module.exports = app;