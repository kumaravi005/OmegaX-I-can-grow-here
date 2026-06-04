const router = require("express").Router();
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { asyncHandler } = require("../utils/asyncHandler");
const controller = require("../controllers/mentor.controller");

router.use(authenticate, authorize(["mentor"]));
router.post("/profile", validate(controller.profileSchema), asyncHandler(controller.upsertProfile));
router.get("/students", asyncHandler(controller.listStudents));
router.get("/students/:studentId/overview", validate(controller.studentIdSchema), asyncHandler(controller.studentOverview));
router.post("/tasks/:studentId/assign", validate(controller.assignTaskSchema), asyncHandler(controller.assignTask));
router.post("/tasks/:taskId/feedback", validate(controller.feedbackSchema), asyncHandler(controller.giveTaskFeedback));

module.exports = router;
