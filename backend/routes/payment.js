import { Router } from "express";
import { verifyPayment } from "../controllers/paymentController.js";
import { validatePayment } from "../middlewares/validPayment.js";

const router = Router();
router.post("/verify", validatePayment, verifyPayment);
export default router;
