import express from "express";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";

import { openApiSpec } from "./lib/swagger.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { healthRouter } from "./routes/health.routes.js";
import router from "./routes/routes.js";

export const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec as object));
app.use(healthRouter);
app.use("/api", router);

app.use(notFoundHandler);
app.use(errorHandler);
