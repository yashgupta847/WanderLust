const express = require("express");
const router = express.Router();
const Razorpay = require("razorpay");

const razor = new Razorpay({
  key_id: process.env.TESTAPI_KEY,
  key_secret: process.env.TESTKEY_SECRET
});

router.post("/createOrder", async (req, res) => {
  const { amount } = req.body;
  const options = {
    amount: amount * 100,
    currency: "INR",
  };

  const order = await razor.orders.create(options);
  res.json(order);
});

module.exports = router;
