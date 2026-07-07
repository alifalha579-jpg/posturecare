const router = require("express").Router();
const { body } = require("express-validator");
const ctrl     = require("../controllers/appointmentController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");

router.use(protect);

router.post(
  "/",
  [
    body("doctorId").notEmpty().withMessage("Doctor ID is required."),
    body("patientName").trim().notEmpty().withMessage("Patient name is required."),
    body("date").isISO8601().withMessage("Valid date required."),
    body("time").notEmpty().withMessage("Time is required."),
  ],
  validate,
  ctrl.bookAppointment
);

router.get("/",             ctrl.getMyAppointments);
router.patch("/:id/cancel", ctrl.cancelAppointment);

module.exports = router;
