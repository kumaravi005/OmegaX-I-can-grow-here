const router = require("express").Router();

router.use("/auth", require("./auth.routes"));
router.use("/students", require("./student.routes"));
router.use("/mentors", require("./mentor.routes"));
router.use("/sessions", require("./session.routes"));
router.use("/payments", require("./payment.routes"));
router.use("/admin", require("./admin.routes"));

module.exports = router;
