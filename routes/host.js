const express = require("express");
const router = express.Router();

const { isLoggedIn } = require("../middleware");
const hostController = require("../controllers/host");

router.get(
    "/hosts/dashboard",
    isLoggedIn,
    hostController.dashboard
);

module.exports = router;