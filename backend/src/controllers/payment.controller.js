const { z } = require("zod");
const { query } = require("../db/pool");
const { ok, created, fail } = require("../utils/http");
const { plans, getPlan, createOrderId, verifyRazorpaySignature } = require("../services/payment.service");
const { env } = require("../config/env");

const createOrderSchema = z.object({
  body: z.object({
    plan_id: z.enum(["growth", "accelerate"]),
    months: z.number().int().min(1).max(12).default(1)
  })
});

const verifySchema = z.object({
  body: z.object({
    razorpay_order_id: z.string(),
    razorpay_payment_id: z.string(),
    razorpay_signature: z.string()
  })
});

async function getPlans(req, res) {
  return ok(res, { plans });
}

async function createOrder(req, res) {
  if (req.user.role !== "student") return fail(res, 403, "STUDENT_ONLY", "Only students can create payment orders");

  const plan = getPlan(req.body.plan_id);
  const amount = plan.price * req.body.months;
  const orderId = createOrderId();

  await query(
    `INSERT INTO payments (student_id, amount, payment_method, gateway_order_id, status, plan_type, subscription_months, description)
     VALUES ($1, $2, 'razorpay', $3, 'pending', $4, $5, $6)`,
    [req.user.user_id, amount, orderId, req.body.plan_id, req.body.months, `${plan.name} subscription`]
  );

  return created(res, {
    order_id: orderId,
    amount,
    currency: "INR",
    key: env.razorpayKeyId || "rzp_test_configure_me"
  }, "Payment order created");
}

async function verify(req, res) {
  if (req.user.role !== "student") return fail(res, 403, "STUDENT_ONLY", "Only students can verify payments");

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const isValid = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
  if (!isValid) return fail(res, 400, "INVALID_PAYMENT_SIGNATURE", "Payment signature verification failed");

  const payment = await query(
    `UPDATE payments
     SET payment_gateway_id = $3, status = 'completed', completed_at = NOW()
     WHERE gateway_order_id = $1 AND student_id = $2
     RETURNING *`,
    [razorpay_order_id, req.user.user_id, razorpay_payment_id]
  );

  if (!payment.rowCount) return fail(res, 404, "PAYMENT_NOT_FOUND", "Payment order not found");

  const row = payment.rows[0];
  const subscriptionEnd = new Date();
  subscriptionEnd.setMonth(subscriptionEnd.getMonth() + row.subscription_months);

  await query(
    `UPDATE student_profiles
     SET subscription_plan = $2, subscription_start_date = NOW(), subscription_end_date = $3
     WHERE user_id = $1`,
    [req.user.user_id, row.plan_type, subscriptionEnd]
  );

  return ok(res, {
    payment_id: row.id,
    subscription_end_date: subscriptionEnd.toISOString()
  }, "Payment successful! Subscription activated.");
}

async function history(req, res) {
  if (req.user.role !== "student") return fail(res, 403, "STUDENT_ONLY", "Only students can view payment history");

  const result = await query(
    `SELECT id, amount, plan_type AS plan, status, created_at AS date, completed_at
     FROM payments
     WHERE student_id = $1
     ORDER BY created_at DESC`,
    [req.user.user_id]
  );

  return ok(res, { data: result.rows });
}

module.exports = { createOrderSchema, verifySchema, getPlans, createOrder, verify, history };
