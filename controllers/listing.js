const Listing = require('../models/listing');
const { cloudinary } = require("../cloudConfig");


module.exports.index = async (req, res) => {
    const allListing = await Listing.find({});
    res.render('listings/home.ejs', { allListing });

    // Listing.find({}).then((res) =>{
    //     console.log(res);
    // });

};

module.exports.renderNewForm = (req, res) => {
    res.render('listings/new.ejs');
};

module.exports.createListing = async (req, res) => {
    // let {title, description, image, price, country, location} = req.body;
    let location = `${req.body.listing.location}, ${req.body.listing.country}`;
    let response = await fetch(`https://api.maptiler.com/geocoding/${encodeURIComponent(location)}.json?key=${process.env.MAP_API_KEY}`);
    let data = await response.json();   

    let filename = req.file.filename;
    let url = req.file.path;

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = { filename, url };
    newListing.geometry = data.features[0].geometry;
    let savedListing = await newListing.save();
    console.log(savedListing);
    req.flash("success", "New listing is created!");
    res.redirect('/listings');
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id).populate({ path: "reviews", populate: { path: "author" }, }).populate("owner");
    if (!listing) {
        req.flash("error", "Listing you requested for does not exit!");
        res.redirect("/listings");
    }
    res.render('listings/show.ejs', { listing });
};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exit!");
        res.redirect("/listings");
    }
    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/h_320");
    res.render('listings/edit.ejs', { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;

    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    if (typeof req.file != 'undefined') {
        // Delete old image
        await cloudinary.uploader.destroy(listing.image.filename);
        // Save new image
        let filename = req.file.filename;
        let url = req.file.path;
        listing.image = { filename, url };
        await listing.save();
    }

    req.flash("success", "Listing updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    await cloudinary.uploader.destroy(deletedListing.image.filename);
    console.log(deletedListing);
    req.flash("success", "Listing deleted!");
    res.redirect('/listings');
};