const listing = require("../models/listing");
const mongoose = require("mongoose");
module.exports.view = async (req, res, next) => {
  console.log(req.user);
  //console.log(res.locals.currUser._id);
  let { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new ExpressError(404, "Listing id not found"));
  }
  let list = await listing
    .findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");
  console.log(list);
  if (!list) {
    req.flash("Error", "Listing you requested for does not exist");
    return res.redirect("/listings");
  }
  res.render("view.ejs", { list, ORS_KEY: process.env.ORS_KEY });
};
module.exports.edit = async (req, res, next) => {
  let { id } = req.params;
  let list = await listing.findById(id);
  if (!list) {
    req.flash("Error", "Listing you requested for does not exist");
    return res.redirect("/listings");
  }

  res.render("edit.ejs", { list });
};

module.exports.editpatch = async (req, res) => {
  const { id } = req.params;
  const { price, description, title } = req.body;
  const cleanedPrice = parseFloat(price.replace(/[^0-9.]/g, ""));
  const newL = await listing.findByIdAndUpdate(
    id,
    { price: cleanedPrice, description, title },
    { new: true }
  );
  if (req.file) {
    newL.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
    await newL.save();
  }
  req.flash("Success", "Listing Updated Successfully");
  res.redirect(`/listing/${id}/view`);
};

module.exports.new = async (req, res) => {
  let url = req.file.path;
  let filename = req.file.filename;
  let { description, price, title, location, country, image } = req.body;
  let newD = new listing({
    title: title,
    description: description,
    image: image,
    country: country,
    location: location,
    price: price,
  });
  newD.image = { url, filename };
  console.log(req.user);
  newD.owner = req.user._id;
  await newD.save();
  //console.log(newD);
  req.flash("Success", "New Listing Added");
  res.redirect("/listings");
};
module.exports.destroy = async (req, res) => {
  console.log(req.method);
  let { id } = req.params;
  await listing
    .findByIdAndDelete(id)
    .then(() => {
      console.log("Delete done");
    })
    .catch((err) => console.log(err));
  req.flash("Success", " Listing Deleted Successfully");

  res.redirect("/listings");
};
