const crypto = require("crypto");
const { env } = require("../config/env");

const plans = [
  {
    id: "discovery",
    name: "Discovery",
    price: 0,
    duration_days: 7,
    features: ["Free discovery week", "Group orientation", "Career clarity starter assessment"]
  },
  {
    id: "growth",
    name: "Growth",
    price: 2999,
    duration_days: 30,
    features: ["Dedicated mentor", "Weekly sessions", "Task reviews", "Progress dashboard"]
  },
  {
    id: "accelerate",
    name: "Accelerate",
    price: 4999,
    duration_days: 30,
    features: ["Priority mentor matching", "1:1 deep dives", "Portfolio feedback", "Parent progress updates"]
  }
];

function getPlan(planId) {
  return plans.find((plan) => plan.id === planId);
}

function createOrderId() {
  return `order_${crypto.randomBytes(12).toString("hex")}`;
}

function verifyRazorpaySignature(orderId, paymentId, signature) {
  if (!env.razorpayKeySecret) return true;
  const expected = crypto
    .createHmac("sha256", env.razorpayKeySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  return expected === signature;
}

module.exports = { plans, getPlan, createOrderId, verifyRazorpaySignature };
