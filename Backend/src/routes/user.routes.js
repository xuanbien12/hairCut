const express = require("express");
const userController = require("../controllers/user.controller");
const authenticate = require("../middlewares/authenticate");
const authorize = require("../middlewares/authorize");
const validate = require("../middlewares/validate");
const { ROLES } = require("../constants/roles");
const {
  createUserValidator,
  adminUpdateUserValidator,
  updateProfileValidator,
  changePasswordValidator,
} = require("../validators/user.validator");

const router = express.Router();

router.patch("/me", authenticate, updateProfileValidator, validate, userController.updateMyProfile);
router.patch(
  "/me/password",
  authenticate,
  changePasswordValidator,
  validate,
  userController.changeMyPassword
);

router.get("/", authenticate, authorize(ROLES.ADMIN), userController.listUsers);
router.get("/:id", authenticate, authorize(ROLES.ADMIN), userController.getUserById);
router.post(
  "/",
  authenticate,
  authorize(ROLES.ADMIN),
  createUserValidator,
  validate,
  userController.createUser
);
router.patch(
  "/:id",
  authenticate,
  authorize(ROLES.ADMIN),
  adminUpdateUserValidator,
  validate,
  userController.updateUser
);
router.delete("/:id", authenticate, authorize(ROLES.ADMIN), userController.deleteUser);

module.exports = router;
