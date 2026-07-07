const mongoose = require("mongoose");
const logger   = require("../utils/logger");

const connect = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is not set in environment variables.");

  await mongoose.connect(uri, {
    dbName: "posturecare",
  });

  logger.info(`MongoDB connected: ${mongoose.connection.host}`);
};

mongoose.connection.on("disconnected", () =>
  logger.warn("MongoDB disconnected — will attempt to reconnect…")
);
mongoose.connection.on("error", (err) =>
  logger.error(`MongoDB error: ${err.message}`)
);

module.exports = { connect };
