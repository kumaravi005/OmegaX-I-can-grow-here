const router = require("express").Router();
const { asyncHandler } = require("../utils/asyncHandler");
const { validate } = require("../middleware/validate");
const controller = require("../controllers/auth.controller");

router.post("/register", validate(controller.registerSchema), asyncHandler(controller.register));
router.post("/login", validate(controller.loginSchema), asyncHandler(controller.login));
router.post("/google", asyncHandler(controller.googleAuth));
router.post("/logout", asyncHandler(controller.logout));

module.exports = router;
