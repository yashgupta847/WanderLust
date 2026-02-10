const listing = require("../models/listing");
const review = require("../models/reviews");
const User = require("../models/user");

module.exports.newreview = async (req, res) => {
  let { id } = req.params;
  let list = await listing.findById(id);
  let newR = new review(req.body.review);
  if (!list.reviews) {
    list.reviews = [];
  }
  newR.author = req.user._id;
  newR.listing = id;
  list.reviews.push(newR);
  await newR.save();
  await list.save();
  let user = await User.findById(req.user._id);
  user.reviews.push(newR._id);
  //user.listing.push(list._id);
  await user.save();
  req.flash("Success", "New Review Added");
  res.redirect(`/listing/${id}/view`);
};
module.exports.destroyReview = async (req, res) => {
  let { id, reviewid } = req.params;
  console.log(req.user.username);
  console.log(res.locals.currUser.username);
  await listing.findByIdAndUpdate(id, { $pull: { reviews: reviewid } });
  await User.findByIdAndUpdate(res.locals.currUser._id, {
    $pull: { reviews: reviewid },
  });
  await review.findByIdAndDelete(reviewid);
  req.flash("Success", "Review Deleted Succesfully");
  res.redirect(`/listing/${id}/view`);
};
module.exports.seeAll = async (req, res) => {
  let allData = await listing.find({});
  res.render("index.ejs", { allData });
};
