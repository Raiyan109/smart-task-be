import express from "express";
import { EMIController } from "./emi.controller";

const router = express.Router();

router.post("/", EMIController.postEMI);
router.get("/", EMIController.getAllEMI);
router.get("/:id", EMIController.getEMIById);
router.patch("/:id", EMIController.updateEMI);
router.delete("/:id", EMIController.deleteEMI);

export const EMIRoutes = router;
