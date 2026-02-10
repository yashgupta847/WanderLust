const listing = require("../models/listing.js");
const review = require("../models/reviews.js");
const { listingSchema } = require("../serverchemavalidatiousingjoi");
const ExpressError = require("../ExpressError.js"); 
module.exports.isLoggenIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectUrl = req.originalUrl;
    req.flash("Error", "You must be logged in to perform this task");
    return res.redirect("/login");
  }
  next();
};

module.exports.saveRedurectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

module.exports.checkisOwner = async (req, res, next) => {
  let { id } = req.params;
  let listing1 = await listing.findById(id);
  if (!listing1.owner._id.equals(res.locals.currUser._id)) {
    req.flash("Error", "You dont have to permission to perform this task");
    return res.redirect(`/listing/${id}/view`);
  }
  next();
};

module.exports.checkisAuthor = async (req, res, next) => {
  let { id, reviewid } = req.params;
  let review1 = await review.findById(reviewid);
  if (!review1.author.equals(res.locals.currUser._id)) {
    req.flash("Error", "You dont have permission to perform this task");
    return res.redirect(`/listing/${id}/view`);
  }
  next();
};

module.exports.validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};
