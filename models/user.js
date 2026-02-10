const mongoose = require("mongoose");
const passportL = require("passport-local-mongoose");
const userSchema = mongoose.Schema({
  email: {
    type: String,
    required: true,
  },
  booking: [
    {
      type: String,
    },
  ],
  reviews: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
});
userSchema.plugin(passportL);
module.exports = mongoose.model("User", userSchema);