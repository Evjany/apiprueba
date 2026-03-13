import { Router } from "express";
import { getAllNotifications, getNotificationById, createNotification, updateNotification, deleteNotification} from "../controllers/notification.controller.js";

const router = Router();

router.get("/notification", getAllNotifications); // get: Obtener
router.get("/notification/:id", getNotificationById); // post: Crear datos
router.post("/notification", createNotification); // post: Crear datos
router.put("/notification/:id", updateNotification); // put: Actualizar
router.delete("/notification/:id", deleteNotification); // delete: Eliminar

// Exportamos las rutas
export default router;