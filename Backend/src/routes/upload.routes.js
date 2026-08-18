const express = require("express");
const authenticate = require("../middlewares/authenticate");
const upload = require("../middlewares/upload");
const uploadController = require("../controllers/upload.controller");

const router = express.Router();

router.use(authenticate);
router.post("/image", upload.single("image"), uploadController.uploadImage);

module.exports = router;
