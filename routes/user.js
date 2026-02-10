const express = require("express");
const router = express.Router();
const user = require("../models/user");
const passport = require("passport");
const { saveRedurectUrl } = require("../views/middleware");
const userController = require("../controllers/user");
router.get("/signup", (req, res) => {
  res.render("user.ejs");
});

router.post("/signup", userController.signUp);

router.get("/login", (req, res) => {
  res.render("login.ejs");
});

router.post(
  "/login",
  saveRedurectUrl,
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
  }),
  userController.login
);

router.get("/:id/view", userController.userview);
router.get("/logout", userController.logout);

module.exports = router;
