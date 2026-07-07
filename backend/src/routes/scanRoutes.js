const router = require("express").Router();
const ctrl   = require("../controllers/scanController");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.use(protect);

// Single image (front view)
router.post("/",        upload.single("image"),                ctrl.createScan);

// Dual image (front + side)
router.post("/dual",    upload.fields([
  { name:"front", maxCount:1 },
  { name:"side",  maxCount:1 },
]),                                                            ctrl.createDualScan);

router.get("/",         ctrl.getMyScans);
router.get("/stats",    ctrl.getMyStats);
router.get("/:id",      ctrl.getScanById);
router.delete("/:id",   ctrl.deleteScan);

module.exports = router;
