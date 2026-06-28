const express = require("express");
const router = express.Router();

const paymentController = require("../controllers/payment");
const { route } = require("./listing");

router.post("/create-order", paymentController.createOrder);

module.exports = router;