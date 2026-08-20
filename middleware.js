const Listing = require("./models/listing");
const Review = require("./models/review");
const { cloudinary } = require("./cloudConfig");

module.exports.isLoggedIn = (req, res, next) => {
    // console.log(req.user);
    if(!req.isAuthenticated()){
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "You must be logged in to create listing");
        return res.redirect('/login');
    }
    next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

module.exports.isOwner = async(req, res, next) => {
    let {id} = req.params;
    let listing = await Listing.findById(id);
    if(!listing.owner._id.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not the owner of this listing");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

module.exports.isReviewAuthor = async(req, res, next) => {
    let {id, reviewId} = req.params;
    let review = await Review.findById(reviewId);
    if(!review.author.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not the author of this review");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

module.exports.checkDuplicateTitle = async(req, res, next) => {
    // Check if title already exists
    const existingListing = await Listing.findOne({
        title: req.body.listing.title.trim(),
    });
    if (existingListing) {
        if (req.file) {  // Delete uploaded image from Cloudinary
            await cloudinary.uploader.destroy(req.file.filename);
        }
        req.flash("error", "A listing with this title already exists.");
        return res.redirect("/listings/new");
    }
    next();
};


module.exports.checkDuplicateTitleUpdate = async(req, res, next) => {
    let { id } = req.params;
    // Check if another listing already has this title
    const existingListing = await Listing.findOne({title: req.body.listing.title.trim(), _id: { $ne: id },});

    if (existingListing) {
        if (req.file) {
        await cloudinary.uploader.destroy(req.file.filename);
    }
        req.flash("error", "A listing with this title already exists.");
        return res.redirect(`/listings/${id}/edit`);
    }
    next();
};