import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import categoryRoutes from "./category.routes";

const router = Router();

router.use(authenticate);
router.use("/categories", categoryRoutes);

export default router;
