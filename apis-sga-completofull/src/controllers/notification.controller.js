import Notification from "../models/notification.model.js";
import Customer from "../models/customer.model.js"; 
import Appointment from "../models/appointment.model.js"; 

// Función auxiliar para las inclusiones comunes en GET
const notificationIncludeOptions = [
    // Relación con el Cliente (Customer -> Notification)
    { 
        model: Customer, 
        attributes: ['id', 'firstName', 'firstLastName', 'phoneNumber'] 
    },
    // Relación con la Cita (Appointment -> Notification)
    {
        model: Appointment, 
        attributes: ['id', 'date', 'time', 'status'] // Asumo campos clave de Appointment
    }
];


// ----------- VER TODAS LAS NOTIFICACIONES (GET /api/notifications) ----------------
export const getAllNotifications = async (req, res) => {
    try {
        const notifications = await Notification.findAll({
            include: [
                {
                    model: Customer,
                    attributes: [
                        "customer_id",
                        "firstName",
                        "firstLastName",
                        "phoneNumber"
                    ]
                },
                {
                    model: Appointment,
                    attributes: [
                        "appointment_id",
                        "date",
                        "time",
                        "status"
                    ]
                }
            ]
        });

        res.status(200).json(notifications);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error fetching all notifications",
            error: error.message
        });
    }
};


// ----------- VER NOTIFICACIÓN POR ID (GET /api/notifications/:id) ----------------
export const getNotificationById = async (req, res) => {
    try {
        const notification = await Notification.findByPk(req.params.id, {
            include: [
                {
                    model: Customer,
                    attributes: ["customer_id", "firstName", "firstLastName"]
                },
                {
                    model: Appointment,
                    attributes: ["appointment_id", "date", "time", "status"]
                }
            ]
        });

        if (!notification) {
            return res.status(404).json({ message: "Notification not found" });
        }

        res.status(200).json(notification);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching notification by ID",
            error: error.message
        });
    }
};



// ----------- CREAR NOTIFICACIÓN (POST /api/notifications) ----------------
export const createNotification = async (req, res) => {
    try {
        const {
            customer_id,
            appointment_id,
            type,
            subject,
            message,
            status
        } = req.body;

        if (!customer_id || !message) {
            return res.status(400).json({
                message: "customer_id and message are required"
            });
        }

        const notification = await Notification.create({
            customer_id,
            appointment_id: appointment_id || null,
            type: type || "SYSTEM",
            subject: subject || "Notification",
            message,
            status: status || "SENT"
        });

        res.status(201).json(notification);
    } catch (error) {
        res.status(500).json({
            message: "Error creating notification",
            error: error.message
        });
    }
};

// ----------- ACTUALIZAR NOTIFICACIÓN (PUT /api/notifications/:id) ----------------
export const updateNotification = async (req, res) => {
    try {
        const notification = await Notification.findByPk(req.params.id);

        if (!notification) {
            return res.status(404).json({ message: "Notification not found" });
        }

        await notification.update(req.body);

        res.status(200).json(notification);
    } catch (error) {
        res.status(500).json({
            message: "Error updating notification",
            error: error.message
        });
    }
};



// ----------- BORRAR NOTIFICACIÓN (DELETE /api/notifications/:id) ----------------
export const deleteNotification = async (req, res) => {
    try {
        const notification = await Notification.findByPk(req.params.id);

        if (!notification) {
            return res.status(404).json({ message: "Notification not found" });
        }

        await notification.destroy();

        res.status(200).json({
            message: "Notification deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Error deleting notification",
            error: error.message
        });
    }
};
