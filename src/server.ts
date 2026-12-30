import "dotenv/config";
import { createServer } from "node:http";

import { app } from "./app.js";

const port = process.env.PORT || 3001;
const server = createServer(app);

server.listen(port, () => {
  console.log(`API server running at http://localhost:${port}`);
  console.log(`Swagger docs at http://localhost:${port}/docs`);
});
