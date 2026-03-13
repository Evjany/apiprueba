import { Router } from "express";
import { 
    createAppointment, 
    getAppointments, 
    getAppointmentById, 
    getAppointmentsByCustomer, 
    cancelAppointment 
} from "../controllers/appointment.controller.js";

const router = Router();

// --- RUTAS DE CONSULTA Y ACCIÓN CON SEGMENTOS FIJOS (DEBEN IR PRIMERO) ---

// 1. Ver citas por cliente (Ruta de búsqueda, debe ir antes de /:id)
router.get("/customer/:id", getAppointmentsByCustomer); // GET /api/appointments/customer/123

// 2. Cancelar cita (Ruta de acción, debe ir antes de /:id)
router.put("/cancel/:id", cancelAppointment); // PUT /api/appointments/cancel/123


// --- RUTAS DE COLECCIÓN Y RECURSO ÚNICO (DEBEN IR AL FINAL) ---

// 3. Crear cita
router.post("/appointment", createAppointment); // POST /api/appointments

// 4. Ver todas las citas
router.get("/appointment", getAppointments); // GET /api/appointments

// 5. Ver cita por ID (Ruta genérica que empareja si no se emparejó antes)
router.get("/appointment/:id", getAppointmentById); // GET /api/appointments/123


// Exportamos las rutas
export default router;