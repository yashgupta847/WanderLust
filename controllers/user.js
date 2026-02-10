const user = require("../models/user");

module.exports.signUp = async (req, res) => {
  try {
    let { username, email, password } = req.body;
    let newU = new user({
      username: username,
      email: email,
    });
    let registeredUser = await user.register(newU, password);
    console.log(newU);

    req.login(registeredUser, (err) => {
      if (err) return next(err);
      req.flash("Success", "You are registered Succesfully ");
      res.redirect("/listings");
    });
  } catch (e) {
    req.flash("Error", e.message);
    res.redirect("/signup");
  }
};
module.exports.login = async (req, res) => {
  req.flash(
    "Success",
    `Welcome again to wanderlust ${req.user.username.toUpperCase()}`
  );
  let redirect = res.locals.redirectUrl || "/listings";
  res.redirect(redirect);
};

module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    } else {
      req.flash("Success", "logout succesfully");
      res.redirect("/listings");
    }
  });
};

module.exports.userview = async (req, res, next) => {
  let { id } = req.params;
  let cuser = await user
    .findById(id)
    .populate({ path: "reviews", populate: { path: "listing" } });
  let review = cuser.reviews;
  res.render("userview.ejs", { id, review });
};
