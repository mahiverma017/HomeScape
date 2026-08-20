const express = require('express');
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { listingSchema } = require("../schema.js");
const { isLoggedIn, isOwner, checkDuplicateTitle, checkDuplicateTitleUpdate } = require("../middleware.js");
const { populate } = require('../models/user.js');
const listingController = require('../controllers/listing.js');
const multer  = require('multer')
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage });



// joi validation error
const validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body);

    // console.log(error);

    if (error) {
        let errMsg = error.details.map((el) => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};


router.route('/')
    .get(wrapAsync(listingController.index))
    .post(isLoggedIn , upload.single("listing[image]"), validateListing, checkDuplicateTitle, wrapAsync(listingController.createListing));

// show new form
router.get('/new', isLoggedIn, listingController.renderNewForm);

router.route('/:id')
    .get(wrapAsync(listingController.showListing))
    .put(isLoggedIn, isOwner, upload.single("listing[image]"), validateListing, checkDuplicateTitleUpdate, wrapAsync(listingController.updateListing))
    .delete(isLoggedIn, isOwner, wrapAsync(listingController.destroyListing));


// edit form
router.get('/:id/edit', isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm));


module.exports = router;