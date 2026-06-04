const router = require("express").Router();
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { asyncHandler } = require("../utils/asyncHandler");
const controller = require("../controllers/admin.controller");

router.use(authenticate, authorize(["admin"]));
router.get("/dashboard", asyncHandler(controller.dashboard));
router.get("/students", validate(controller.listStudentsSchema), asyncHandler(controller.listStudents));
router.get("/mentors", asyncHandler(controller.listMentors));
router.post("/mentors/:mentorId/verify", validate(controller.mentorIdSchema), asyncHandler(controller.verifyMentor));
router.get("/payments", validate(controller.paymentsSchema), asyncHandler(controller.paymentAnalytics));

module.exports = router;
