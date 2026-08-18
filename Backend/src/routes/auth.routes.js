const express = require("express");
const authController = require("../controllers/auth.controller");
const validate = require("../middlewares/validate");
const authenticate = require("../middlewares/authenticate");
const { registerValidator, loginValidator, refreshValidator } = require("../validators/auth.validator");

const router = express.Router();

router.post("/register", registerValidator, validate, authController.register);
router.post("/login", loginValidator, validate, authController.login);
router.post("/refresh", refreshValidator, validate, authController.refresh);
router.get("/me", authenticate, authController.getMe);

module.exports = router;
