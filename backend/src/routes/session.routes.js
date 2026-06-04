const router = require("express").Router();
const { authenticate } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { asyncHandler } = require("../utils/asyncHandler");
const controller = require("../controllers/session.controller");

router.use(authenticate);
router.get("/mentor-availability", validate(controller.availabilitySchema), asyncHandler(controller.mentorAvailability));
router.post("/book", validate(controller.bookSchema), asyncHandler(controller.book));
router.put("/:sessionId/reschedule", validate(controller.rescheduleSchema), asyncHandler(controller.reschedule));
router.post("/:sessionId/cancel", validate(controller.cancelSchema), asyncHandler(controller.cancel));
router.get("/:sessionId/details", validate(controller.sessionIdSchema), asyncHandler(controller.details));

module.exports = router;
