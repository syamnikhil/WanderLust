const express = require("express");
const router = express.Router();

const Listing = require("../models/listing");
const Booking = require("../models/booking");

const {isLoggedIn} = require("../middleware");

router.post("/listings/:id/book", isLoggedIn, async(req, res) => {
    const listing = await Listing.findById(req.params.id);
    const { checkIn, checkOut, guests } = req.body;
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    checkInDate.setHours(12, 0, 0, 0);
    checkOutDate.setHours(12, 0, 0, 0);

    const days = Math.ceil(
        (checkOutDate - checkInDate) / (1000 * 60 * 60 * 24)
    );

    const totalPrice = days * listing.price;
    
    const booking = new Booking({
        listing: listing._id,
        user: req.user._id,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        guests,
        totalPrice
    });

    const existingBooking = await Booking.findOne({
        listing: listing._id,
        $or: [
            {
                checkIn: {$lte: checkOut},
                checkOut: {$gte: checkIn}
            }
        ]
    });

    if(existingBooking) {
        req.flash("error", "Room already Booked for selected Days");

        return res.redirect(`/listings/${listing._id}`);
    }

    await booking.save();

    req.flash("success", "booking confirmed");
    res.redirect(`/listings/${listing._id}`);
});

module.exports = router;