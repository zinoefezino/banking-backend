// server.js
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");
const customerRoutes = require("./src/routes/customerRoutes");
const { loginToNibss } = require("./src/services/nibssService");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Routes
app.use("/api/customers", customerRoutes);

// Welcome Route
app.get("/", (req, res) => {
  res.json({
    message: "🏦 Zino Bank Backend",
    status: "Running with NIBSS Integration",
  });
});

const startServer = async () => {
  try {
    await loginToNibss();
    console.log("✅ Successfully authenticated with NIBSS");
  } catch (err) {
    console.error("⚠️ NIBSS login failed on startup");
  }

  app.listen(PORT, () => {
    console.log(`🚀 Zino Bank Backend running on http://localhost:${PORT}`);
  });
};

startServer();
