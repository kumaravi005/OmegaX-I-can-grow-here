const dotenv = require("dotenv");

dotenv.config();

const required = ["JWT_SECRET"];

for (const key of required) {
  if (!process.env[key]) {
    process.env[key] = key === "JWT_SECRET" ? "development_only_change_me" : "";
  }
}

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 3000),
  baseUrl: process.env.BASE_URL || "http://localhost:3000",
  frontendOrigins: (process.env.FRONTEND_ORIGINS || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "24h",
  razorpayKeyId: process.env.RAZORPAY_KEY_ID,
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET,
  wherebyApiKey: process.env.WHEREBY_API_KEY
};

module.exports = { env };
