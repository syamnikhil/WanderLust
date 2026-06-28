const express = require("express");
const router = express.Router();
const Listing = require("../models/listing");

router.get("/trip-planner", (req, res) => {
    res.render("listings/plannerForm");
});

router.post("/trip-planner", async (req, res) => {
    const { location, budget, days } = req.body;
    const maxPricePerDay = budget / days;

    const listings = await Listing.find({
        location: {
            $regex: location,
            $options: "i"
        },
        price: {
            $lte: maxPricePerDay
        }
    });

    res.render("listings/results", { listings });
});

module.exports = router;