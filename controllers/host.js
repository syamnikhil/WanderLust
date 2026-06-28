const Listing = require("../models/listing");
const Booking = require("../models/booking");

module.exports.dashboard = async (req, res) => {

    const properties = await Listing.find({
        owner: req.user._id
    });

    const propertyIds = properties.map(
        property => property._id
    );

    const bookings = await Booking.find({
        listing: { $in: propertyIds }
    })
    .populate("user")
    .populate("listing");

    let revenue = 0;

    bookings.forEach(booking => {
        revenue += booking.totalPrice;
    });

    res.render(
        "hosts/dashboard",
        {
            properties,
            bookings,
            revenue
        }
    );
};