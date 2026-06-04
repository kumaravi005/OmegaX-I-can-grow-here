const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const { env } = require("./config/env");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const routes = require("./routes");

const app = express();

app.use(helmet());
app.use(cors({ origin: env.frontendOrigins, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.use("/auth", rateLimit({ windowMs: 15 * 60 * 1000, max: 5, skipSuccessfulRequests: true }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "omegax-backend" });
});

app.use("/", routes);
app.use(notFound);
app.use(errorHandler);

module.exports = { app };
