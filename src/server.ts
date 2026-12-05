import "dotenv/config";
import express from "express";

import { createServer } from "node:http";
import router from "./routes/routes";

const app = express();
const port = process.env.PORT || 3001;
const server = createServer(app);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api", router);

server.listen(port, () => {
  console.log(`API server running at http://localhost:${port}`);
});
