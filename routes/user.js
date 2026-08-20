const express = require('express');
const router = express.Router();
const wrapAsync = require('../utils/wrapAsync');
const passport = require('passport');
const { saveRedirectUrl } = require("../middleware.js");
const listingController = require('../controllers/user.js');


// signup page
router.route('/signup')
    .get(listingController.renderSignupForm)
    .post(wrapAsync(listingController.signup));


// login page
router.route('/login')
    .get(listingController.renderLoginForm)
    .post(saveRedirectUrl, passport.authenticate('local', { failureRedirect: '/login', failureFlash: true }), listingController.login);


// logout
router.get('/logout', listingController.logout);


module.exports = router;