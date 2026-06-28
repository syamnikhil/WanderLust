const Listing = require("../models/listing");
const Booking = require("../models/booking");

module.exports.index = async (req, res) => {
    let allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: { path: "author" },
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    const bookings = await Booking.find({
        listing: id
    });

    res.render("listings/show.ejs", {listing, bookings, razorpayKey: process.env.RAZORPAY_KEY_ID});
};

module.exports.createListing = async (req, res) => {
    let url = req.file.path;
    let filename = req.file.filename;

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = { url, filename };
    await newListing.save();

    req.flash("success", "New listing created");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url.replace("/upload", "/upload/w_250");

    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }

    Object.assign(listing, req.body.listing);

    if (req.file) {
        listing.image = {
            url: req.file.path,
            filename: req.file.filename,
        };
    }

    await listing.save();
    req.flash("success", "Listing updated");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    const deletedListing = await Listing.findByIdAndDelete(id);

    if (!deletedListing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }

    req.flash("success", "Listing deleted!");
    res.redirect("/listings");
};


module.exports.searchListing = async(req, res) => {
     const { q } = req.query;
    const listings = await Listing.find({
        $or: [
            {
                title: {
                    $regex: q,
                    $options: "i"
                }
            },
            {
                location: {
                    $regex: q,
                    $options: "i"
                }
            }
        ]
    });

    // If exactly one match, open it directly
    if (listings.length === 1) {
        return res.redirect(`/listings/${listings[0]._id}`);
    }

    res.render("listings/searchResults", {listings,q});
}


module.exports.trendingProperties = async (req, res) => {
    const trending = await Booking.aggregate([
        {
            $group: {
                _id: "$listing",
                totalBookings: { $sum: 1 }
            }
        },
        {
            $sort: {
                totalBookings: -1
            }
        },
        {
            $limit: 6
        }
    ]);

    const listingIds = trending.map(item => item._id);

    const listings = await Listing.find({
        _id: { $in: listingIds }
    });

    res.render("listings/trending.ejs", { listings });
};