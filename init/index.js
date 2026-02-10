require("dotenv").config({ path: "../.env" });
const mongoose = require("mongoose");
const data = require("./init.js");
const listing = require("../models/listing.js");
async function logCollections() {
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log(collections.map((c) => c.name));
}
const iniDB = async () => {
  await listing.deleteMany({});
  console.log("🧹 All listings deleted");

  const listingsWithOwner = data.data.map((el) => ({
    ...el,
    owner: "690cac67ec1d4973a8e0dea3",
  }));

  await listing.insertMany(listingsWithOwner);
  console.log("🌱 Database seeded successfully");
};
async function main() {
  try {
    console.log("MongoDB URL:", process.env.URLMONGOATLAS);
    await mongoose.connect(process.env.URLMONGOATLAS);
    console.log("Connected successfully to MongoDB Atlas");
    await logCollections();
    await iniDB();
  } catch (err) {
    console.error(" Connection error:", err);
  } finally {
    mongoose.connection.close();
  }
}

main();
