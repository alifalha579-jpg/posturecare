const winston = require("winston");

const { combine, timestamp, printf, colorize, errors } = winston.format;

const fmt = printf(({ level, message, timestamp, stack }) =>
  stack
    ? `${timestamp}  ${level}  ${message}\n${stack}`
    : `${timestamp}  ${level}  ${message}`
);

const logger = winston.createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: combine(errors({ stack: true }), timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), fmt),
  transports: [
    new winston.transports.Console({
      format: combine(colorize(), errors({ stack: true }), timestamp({ format: "HH:mm:ss" }), fmt),
    }),
  ],
});

module.exports = logger;
