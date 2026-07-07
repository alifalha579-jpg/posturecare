const router = require("express").Router();
const { body } = require("express-validator");
const ctrl   = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");

router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required."),
    body("email").isEmail().withMessage("Valid email required.").normalizeEmail(),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters."),
  ],
  validate,
  ctrl.register
);

router.post(
  "/login",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").notEmpty(),
  ],
  validate,
  ctrl.login
);

router.get("/me",              protect, ctrl.getMe);
router.patch("/me",            protect, ctrl.updateProfile);
router.patch("/me/password",   protect, ctrl.changePassword);

module.exports = router;
