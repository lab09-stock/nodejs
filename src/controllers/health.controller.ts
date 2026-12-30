import type { RequestHandler } from "express";

import { sendSuccess } from "../lib/response.js";

export const getHealth: RequestHandler = (_req, res) => {
  sendSuccess(res, {
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
};
