import { Router } from "express";
import tracking from "./t";
import healthcheck from "./healthcheck";

const router = Router();

router.use(tracking);
router.use(healthcheck);

export default router;
