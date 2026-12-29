// app.js
require("dotenv").config();
const express = require("express");
const path = require("node:path");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const helmet = require("helmet");
const {
  authenticateTokenFromHeader,
  authenticateTokenFromCookies,
} = require("./middlewares/authenticateToken");
const {
  externalApiLimiter,
  generalApiLimiter,
} = require("./middlewares/rateLimiter");
// New Middlewares
const authenticateApiKey = require("./middlewares/authenticateApiKey");
const apiLogger = require("./middlewares/apiLogger");
const swaggerUi = require("swagger-ui-express");
const swaggerSpecs = require("./config/swagger");
const { createManualMiddleware } = require("./helpers/apiManual");

const authRoutes = require("./routes/authRoutes");
const suppliesRoutes = require("./routes/suppliesRoutes");
const smogImportRoutes = require("./routes/smogImportRoutes");
const smogImportRoutesV2 = require("./routes/smogImportRoutesV2");
const frontendRoutes = require("./routes/frontendRoutes");
const activitiesRoutes = require("./routes/activities");
const measure1Routes = require("./routes/measure1");
const measure2Routes = require("./routes/measure2");
const measure3Routes = require("./routes/measure3");
const measure4Routes = require("./routes/measure4");
const dashboardRoutes = require("./routes/dashboardRoutes");
const pherRoutes = require("./routes/pherRoutes");
const region1ExportRoutes = require("./routes/region1ExportRoutes");
const { createPublicRouter } = require("./routes/publicV2Routes");

const app = express();

app.set("trust proxy", 1);

// Normalize double slashes in URL (e.g. //api/... -> /api/...) from reverse proxy
app.use((req, res, next) => {
  req.url = req.url.replace(/\/+/g, "/");
  next();
});

// Middleware
app.use(helmet());
app.use(express.json({ limit: "200mb" }));
app.use(express.urlencoded({ limit: "200mb", extended: true }));
app.use(cookieParser());
app.use(morgan("combined"));

// CORS Configuration
app.use(cors((req, callback) => {
  const isPublic = /^\/api\/(public(?:\/|$)|region1_export(?:\/|$))/.test(req.path);
  callback(null, {
    origin: isPublic ? '*' : process.env.CLIENT_URL || 'http://localhost:3000',
    methods: isPublic ? ['GET', 'HEAD', 'POST', 'OPTIONS'] : ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'],
    exposedHeaders: ['RateLimit-Limit', 'RateLimit-Remaining', 'RateLimit-Reset', 'Retry-After', 'Content-Disposition', 'Content-Description'],
  });
}));

// Rate Limiting สำหรับทุกเส้นทาง
app.use("/api/", generalApiLimiter);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/supplies", authenticateTokenFromCookies, suppliesRoutes);
app.use("/api/frontend", frontendRoutes);
app.use("/api/activities", authenticateTokenFromCookies, activitiesRoutes);
app.use("/api/measure1", measure1Routes);
app.use("/api/measure2", measure2Routes);
app.use("/api/measure3", measure3Routes);
app.use("/api/measure4", measure4Routes);
app.use("/api/public/v2", createPublicRouter());
app.use("/api/public", dashboardRoutes);
app.use("/api/pher", pherRoutes);
app.use("/api/region1_export", region1ExportRoutes); // Export APIs for Health Region 1

// JWT authenticated smog_import (for hospitals using login)
app.use(
  "/api/smog_import",
  authenticateTokenFromHeader,  // JWT Auth (hospitals login first, send Bearer token)
  externalApiLimiter,           // Rate Limit
  smogImportRoutes              // Controller
);

// API Key authenticated version
app.use(
  "/api/smog_import_v2",
  smogImportRoutesV2
);

// Swagger Documentation
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'docs/manual/home.html')));
app.use('/api-manual', createManualMiddleware());
app.get('/api-docs.json', (req, res) => res.json(swaggerSpecs));
app.use("/api-docs", helmet.contentSecurityPolicy({
  directives: { imgSrc: ["'self'", 'data:', 'blob:'] },
}), swaggerUi.serve, swaggerUi.setup(swaggerSpecs, {
  customSiteTitle: 'เอกสาร API ระบบเฝ้าระวังหมอกควัน เขตสุขภาพที่ 1',
  customCssUrl: ['/api-manual/fonts.css', '/api-manual/swagger-font.css'],
  swaggerOptions: { validatorUrl: null, docExpansion: 'none', displayRequestDuration: true },
}));

// Health Check Endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "API is running." });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
  res.status(500).json({ message: "Internal server error." });
});

// Start the server
const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Express API running on port ${PORT}`);
  });
}
module.exports = app;
