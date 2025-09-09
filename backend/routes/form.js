import { Router } from "express";
import { createForm } from "../controllers/formController.js";
import { validateForm } from "../middlewares/validateForm.js";

const router = Router();

router.post("/create", validateForm, createForm);

export default router;
