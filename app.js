if (process.env.NODE_ENV != "production") require("dotenv").config();
const razorPay = require("razorpay");
const razorPayInstance = new razorPay({
  key_id: process.env.TESTAPI_KEY,
  key_secret: process.env.TESTKEY_SECRET,
});
const express = require("express");
const app = express();
const port = 8080;
const path = require("path");
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
let methodOverride = require("method-override");
app.use(methodOverride("_method"));
const mongoose = require("mongoose");
const ejsMate = require("ejs-mate");
app.engine("ejs", ejsMate);
const expressLayouts = require("express-ejs-layouts");
const listing = require("./models/listing.js")
app.use(expressLayouts);
app.set("layout", "layouts/boilerplate.ejs");
const ExpressError = require("./ExpressError.js");
const flash = require("connect-flash");
const session = require("express-session");
const connectmongo = require("connect-mongo");
const { reviewSchema } = require("./serverchemavalidatiousingjoi.js");
const listingrouter = require("./routes/listings.js");
const userrouter = require("./routes/user.js");
const passport = require("passport");
const LocalStratergy = require("passport-local");
const user = require("./models/user.js");
const { isLoggenIn, checkisAuthor } = require("./views/middleware.js");
const store = connectmongo.create({
  mongoUrl: process.env.URLMONGOATLAS,
  crypto: {
    secret: "superKey",
  },
  touchAfter: 24 * 60 * 60,
});

const sessionOptions = {
  store,
  secret: "superKey",
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};
mongoose.connection.once("open", () => {
  console.log(`Connected to DB: ${mongoose.connection.name}`);
});

const reviewController = require("./controllers/review.js");
app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStratergy(user.authenticate()));
passport.serializeUser(user.serializeUser());
passport.deserializeUser(user.deserializeUser());
app.use((req, res, next) => {
  res.locals.Success = req.flash("Success");
  res.locals.Error = req.flash("Error");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});
app.use("/user", userrouter);

function asyncWrap(fn) {
  return function (req, res, next) {
    fn(req, res, next).catch((err) => next(err));
  };
}
main()
  .then(() => {
    console.log("Connection Done");
  })
  .catch(() => {
    console.log("Some error");
  });

async function main() {
  const mongoURL =
    process.env.URLMONGOATLAS || "mongodb://127.0.0.1:27017/AIRBNB";
  await mongoose.connect(mongoURL);
  console.log(`✅ Connected to MongoDB: ${mongoose.connection.name}`);
}
const valideReview = (req, res, next) => {
  let { error } = reviewSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};
const paymentRouter = require("./routes/payment");
app.use("/payment", paymentRouter); // ← ADD THIS HERE

app.get("/listings", asyncWrap(reviewController.seeAll));
app.use("/listing", listingrouter);
app.use("/", userrouter);
app.post(
  "/listing/:id/reviews",
  isLoggenIn,
  valideReview,
  asyncWrap(reviewController.newreview)
);
app.get("/listings/filter", async (req, res) => {
  let maxPrice = Number(req.query.max);
  let allData = await listing
    .find({ price: { $lte: maxPrice } })
    .sort({ price: 1 });
  res.render("index.ejs", { allData }); 
});

app.delete(
  "/listing/:id/review/:reviewid",
  isLoggenIn,
  checkisAuthor,
  asyncWrap(reviewController.destroyReview)
);

app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || "Something went wrong!";
  res.status(status).render("error", { message });
});
app.listen(port, (req, res) => {
  console.log("Hello");
});