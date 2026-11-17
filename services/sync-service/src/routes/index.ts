import { Router } from "express";
import hubspotSync from "./hubspot/sync/route";
import salesforceSync from "./salesforce/sync/route";
import healthcheck from "./healtcheck/route";

const router = Router();

router.use(hubspotSync);
router.use(salesforceSync);
router.use(healthcheck);

export default router;
