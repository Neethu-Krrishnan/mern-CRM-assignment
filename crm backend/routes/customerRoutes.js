
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { body } from "express-validator";
import validate from "../middleware/validate.js";

import {
  getCustomers,
  createCustomer,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} from "../controllers/customerController.js";

const router = express.Router();

router.get("/", authMiddleware, getCustomers);

router.post(
  "/",
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("phone").notEmpty().withMessage("Phone is required"),
  ],
  validate,
  authMiddleware,
  createCustomer
);

router.get("/:id", authMiddleware, getCustomerById);

router.put(
  "/:id",
  [
    body("name").optional().notEmpty(),
    body("email").optional().isEmail(),
    body("phone").optional().notEmpty(),
    body("status").optional().isIn(["Active", "Inactive"]),
  ],
  validate,
  authMiddleware,
  updateCustomer
);

router.delete("/:id", authMiddleware, deleteCustomer);

export default router;
