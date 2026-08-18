const mongoose = require("mongoose");
const env = require("./env");

async function connectDB() {
  mongoose.connection.on("connected", () => {
    console.log("[MongoDB] connected");
  });

  mongoose.connection.on("error", (err) => {
    console.error("[MongoDB] connection error:", err.message);
  });

  await mongoose.connect(env.mongoUri);
}

module.exports = connectDB;
