const router = require("express").Router();
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { asyncHandler } = require("../utils/asyncHandler");
const controller = require("../controllers/student.controller");

router.use(authenticate, authorize(["student"]));
router.post("/discovery-week", asyncHandler(controller.startDiscoveryWeek));
router.get("/profile", asyncHandler(controller.getProfile));
router.put("/profile", validate(controller.updateProfileSchema), asyncHandler(controller.updateProfile));
router.get("/tasks", validate(controller.listTasksSchema), asyncHandler(controller.listTasks));
router.post("/tasks/:taskId/submit", validate(controller.submitTaskSchema), asyncHandler(controller.submitTask));
router.get("/progress", asyncHandler(controller.getProgress));

module.exports = router;
