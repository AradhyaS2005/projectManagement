import { Router } from "express";
import { healthCheck } from "../controllers/healthcheck.controllers.js";

const router = Router()

router.route("/").get(healthCheck)

export default router // since it is default you can take any name instead of rounter, here I have taken healthCheckRouter in app.js