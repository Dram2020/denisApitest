"use strict";

const express = require("express");

const createHealthRouter = (config) => {
  const router = express.Router();

  /**
   * @swagger
   * tags:
   *   name: Health
   *   description: Endpoints to check the general health of the service.
   */

  /**
   * @swagger
   * /api/health:
   *   get:
   *     summary: Verify that the API responds and retrieve basic network information.
   *     tags: [Health]
   *     responses:
   *       200:
   *         description: The service is responding correctly.
   *       503:
   *         description: The service cannot reach the configured network.
   */
  router.get("/", async (req, res, next) => {
    try {
      const rpcProvider = req.app.get("provider");
      const network = await rpcProvider.getNetwork();
      res.json({
        status: "ok",
        chainId: Number(network.chainId),
        name: network.name,
      });
    } catch (error) {
      if (!error.statusCode) {
        error.statusCode = 503;
      }
      next(error);
    }
  });

  /**
   * @swagger
   * /api/health/rpc:
   *   get:
   *     summary: Check whether the configured RPC endpoint is available.
   *     tags: [Health]
   *     responses:
   *       200:
   *         description: The RPC endpoint is reachable and returned network data.
   *       503:
   *         description: The RPC endpoint is not available.
   */
  router.get("/rpc", async (req, res, next) => {
    try {
      const rpcProvider = req.app.get("provider");
      const [network, blockNumber] = await Promise.all([
        rpcProvider.getNetwork(),
        rpcProvider.getBlockNumber(),
      ]);

      res.json({
        status: "ok",
        chainId: Number(network.chainId),
        name: network.name,
        blockNumber,
        endpoints: config.rpcUrls,
        checkedAt: new Date().toISOString(),
      });
    } catch (error) {
      if (!error.statusCode) {
        error.statusCode = 503;
      }
      next(error);
    }
  });

  return router;
};

module.exports = createHealthRouter;
