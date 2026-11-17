import { route } from "@/server/utils/routes";
import * as db from "./database";

export const GET = route({ auth: "required" }, async () => {
    return db.getAllPricingPlans();
});
