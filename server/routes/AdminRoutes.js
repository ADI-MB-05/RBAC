import express from "express";
import { authenticate } from "../middleware/AuthMiddleware.js";
import { can } from "../middleware/can.js"; // RBAC middleware
import { listUsers, changeRole } from "../controllers/AdminController.js";
import AuditLog from "../models/AuditLog.js"; 

const router = express.Router();

//Existing admin features
router.get("/users", authenticate, can("users:manage"), listUsers);
router.patch("/users/:id/role", authenticate, can("users:manage"), changeRole);

// Fetch all audit logs (Admin only)
router.get("/logs", authenticate, can("users:manage"), async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate("actorId", "email role") // Get readable info about the user
      .sort({ createdAt: -1 });

    res.json(logs);
  } catch (err) {
    console.error("Error fetching audit logs:", err);
    res.status(500).json({ message: "Error retrieving logs" });
  }
});

export default router;
