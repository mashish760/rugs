require("dotenv").config();
const express = require("express");
const apiRoutes = require("./src/routes/apiRoutes");
const webRoutes = require("./src/routes/webRoutes.js");
const Helpers = require("./src/config/helpers.js");
const multer = require("multer");
const bodyParser = require("body-parser");
const upload = multer({ dest: "uploads/" });
const cors = require("cors");
const path = require("path");
const errorHandler = require("./src/middlewares/errorHandler");
const db = require("./src/models/index");
const cron = require("./src/config/cron.js");  
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger-output.json');
const app = express();
app.set("views", path.join(__dirname, "views"));
app.set("trust proxy", 1);

var dir = path.join(__dirname, 'public');

// Swagger UI
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, {
    explorer: true,
    customSiteTitle: 'My API Documentation',
  })
);

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(dir));

// Middleware

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(cors({origin: true}));

// API Key Middleware
function apiKeyMiddleware(req, res, next) {
  const apiKey = req.headers["x-api-key"];
  const userType = req.headers["user-type"];
  if (!apiKey) {
    return res
      .status(403)
      .json({ message: "Unauthorized: API Key is missing" });
  }
  if (apiKey !== process.env.API_KEY) {
    return res.status(403).json({ message: "Unauthorized: Invalid API Key" });
  }
  next();
}
app.use(apiKeyMiddleware);

// Routes
app.use("/api/v1", apiRoutes);
app.use("/admin", webRoutes);

// Handle unsupported routes
app.all("*", (req, res) => {
  return Helpers.response(res, req, 404, false, "Page Not Found !!", {});
});

// Error handling middleware
app.use(errorHandler);

// Start the server
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`❌ Port ${PORT} is already in use. Please free the port or use a different one.`);
    process.exit(1);
  } else {
    throw err;
  } 
});