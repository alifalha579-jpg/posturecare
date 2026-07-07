const router = require("express").Router();
const ctrl   = require("../controllers/doctorController");
const { protect } = require("../middleware/auth");

router.use(protect);
router.get("/",    ctrl.getAllDoctors);
router.get("/:id", ctrl.getDoctorById);

module.exports = router;
