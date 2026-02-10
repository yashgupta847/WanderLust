const express = require("express");
const router = express.Router();

const {
  isLoggenIn,
  checkisOwner,
  validateListing,
} = require("../views/middleware.js");
const listingController = require("../controllers/listing.js");
const multer = require("multer");
const { storage } = require("../cloudconfig.js");
const upload = multer({ storage });

function asyncWrap(fn) {
  return function (req, res, next) {
    fn(req, res, next).catch((err) => next(err));
  };
}

router.get("/:id/view", asyncWrap(listingController.view));

router.get(
  "/:id/edit",
  checkisOwner,
  isLoggenIn,
  asyncWrap(listingController.edit)
);

router.patch(
  "/:id",
  upload.single("image"),
  isLoggenIn,
  checkisOwner,
  asyncWrap(listingController.editpatch)
);

router.get("/new", isLoggenIn, (req, res) => {
  res.render("new.ejs");
});
router.get("/book/:price", (req, res) => {
  const {price} = req.params;
  res.render("book.ejs", { price });
});

router.post(
  "/new",
  isLoggenIn,
  upload.single("image"),
  validateListing,
  asyncWrap(listingController.new)
);

router.delete(
  "/:id/delete",
  isLoggenIn,
  checkisOwner,
  asyncWrap(listingController.destroy)
);
module.exports = router;
