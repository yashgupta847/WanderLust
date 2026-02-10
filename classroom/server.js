const express = require("express");
const app = express();
const session = require("express-session");
const path = require("path");
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
const sessionOptions = {
  secret: "supersecret",
  resave: false,
  saveUninitialized: true,
};
const flash = require("connect-flash");
app.use(session(sessionOptions));
app.use(flash());
app.get("/register", (req, res) => {
  let { name = "priya" } = req.query;
  req.session.name = name;
  console.log(req.session.name);
  if (name === "yash") req.flash("Error", "User not register");
  else req.flash("Success", "User register successfully");

  res.redirect("/hello");
});
app.use((req, res, next) => {
  res.locals.Smsg = req.flash("Success");
  res.locals.Emsg = req.flash("Error");
  next();
});

app.get("/hello", (req, res) => {
  let name = req.session.name;
  res.render("page.ejs", { name });
});

app.listen(3000, (req, res) => {
  console.log("Server is listening");
});
