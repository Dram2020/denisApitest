"use strict";

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const blockchainRoutes = require("./routes/blockchainRoutes");
const healthRoutes = require("./routes/healthRoutes");
const swaggerRouter = require("./swagger");
const errorHandler = require("./middleware/errorHandler");
const { provider, config } = require("./config/blockchain");

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

const logLevel = process.env.LOG_LEVEL || "dev";
app.use(morgan(logLevel));

app.set("provider", provider);

app.use("/api/blockchain", blockchainRoutes);
app.use("/api/health", healthRoutes(config));
app.use("/api/docs", swaggerRouter);

app.use(errorHandler);

module.exports = app;
