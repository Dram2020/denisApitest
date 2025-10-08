"use strict";

const express = require("express");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");
const path = require("path");
const pkg = require("../../package.json");

const router = express.Router();

const options = {
  definition: {
    openapi: "3.1.0",
    info: {
      title: "denisApitest API",
      version: pkg.version,
      description:
        "Read-only REST API that exposes data from contracts deployed on Holesky.",
    },
    servers: [
      {
        url: "http://localhost:" + (process.env.PORT || 4100),
      },
    ],
  },
  apis: [
    path.join(__dirname, "..", "routes", "*.js"),
  ],
};

const swaggerSpec = swaggerJsdoc(options);

router.use("/", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

module.exports = router;
