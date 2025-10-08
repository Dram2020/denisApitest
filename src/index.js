"use strict";

require("dotenv").config();

const app = require("./server");

const port = process.env.PORT || 4100;

app.listen(port, () => {
  console.log(`denisApitest running on port ${port}`);
});
