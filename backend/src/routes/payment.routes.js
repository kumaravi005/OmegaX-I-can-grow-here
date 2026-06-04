const router = require("express").Router();
const { authenticate } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { asyncHandler } = require("../utils/asyncHandler");
const controller = require("../controllers/payment.controller");

router.get("/plans", asyncHandler(controller.getPlans));
router.use(authenticate);
router.post("/create-order", validate(controller.createOrderSchema), asyncHandler(controller.createOrder));
router.post("/verify", validate(controller.verifySchema), asyncHandler(controller.verify));
router.get("/history", asyncHandler(controller.history));

module.exports = router;
