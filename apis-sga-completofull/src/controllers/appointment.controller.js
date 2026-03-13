// src/controllers/appointment.controller.js
import Appointment from "../models/appointment.model.js";
import Customer from "../models/customer.model.js";
import Optometrist from "../models/optometrist.model.js";
import ExamType from "../models/examType.model.js";

// Importamos Op para el query de conflicto de horario
import { Op } from 'sequelize'; 


// ----------------------------------------------------
// UTILITY: Manejador de Errores para Consistencia
// ----------------------------------------------------
const handleSequelizeError = (res, error, defaultMessage) => {
    // 409 Conflict: Problemas de unicidad (si aplica)
    if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({ 
            message: "Conflict: The data is already registered.", 
            details: error.errors.map(err => err.message) 
        });
    }
    // 400 Bad Request: Fallo en la validación (e.g., campo nulo)
    if (error.name === 'SequelizeValidationError') {
        return res.status(400).json({ 
            message: "Validation failed: Missing or incorrect data.", 
            details: error.errors.map(err => err.message) 
        });
    }
    // 409 Conflict: Violación de Clave Foránea (Intentar borrar/actualizar FK)
    if (error.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(409).json({ 
            message: "Conflict: Cannot perform operation due to missing associated records (Customer/Optometrist/ExamType).", 
            details: "Please ensure all Foreign Keys exist."
        });
    }
    
    // 500 Internal Server Error para otros errores
    console.error("Sequelize Error:", error);
    return res.status(500).json({ 
        message: defaultMessage, 
        error: error.message
    });
};


// ------ CREAR CITA (Con validación de FK y conflicto de horario) ------ //
export const createAppointment = async (req, res) => {
    try {
        const { date, time, customer_id, exam_type_id, optometrist_id } = req.body;

        if (!date || !time || !customer_id || !exam_type_id || !optometrist_id) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const customerExists = await Customer.findByPk(customer_id);
        if (!customerExists) return res.status(404).json({ message: "Customer not found" });

        const optometristExists = await Optometrist.findByPk(optometrist_id);
        if (!optometristExists) return res.status(404).json({ message: "Optometrist not found" });

        const examTypeExists = await ExamType.findByPk(exam_type_id);
        if (!examTypeExists) return res.status(404).json({ message: "Exam Type not found" });

        const conflict = await Appointment.findOne({
            where: { optometrist_id, date, time, status: { [Op.ne]: 'cancelada' } }
        });

        if (conflict) return res.status(409).json({ message: "Scheduling conflict" });

        const newAppointment = await Appointment.create({
            date,
            time,
            customer_id,
            exam_type_id,
            optometrist_id,
            status: "pendiente",
        });

        res.status(201).json({ message: "Appointment created", appointment: newAppointment });

    } catch (error) {
        handleSequelizeError(res, error, "Error creating appointment");
    }
};
// ------------------------ //


// ------ VER TODAS LAS CITAS (Con asociaciones) ------ //
export const getAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.findAll({
            include: [
                { 
                    model: Customer, 
                    attributes: ['firstName', 'firstLastName'] 
                },
                { 
                    model: Optometrist, 
                    attributes: ['professionalCardCode', 'firstName'] // ✅ CORRECTO
                },
                { 
                    model: ExamType, 
                    attributes: ['name'] 
                }
            ],
            order: [['date', 'ASC'], ['time', 'ASC']]
        });

        res.status(200).json(appointments);

    } catch (error) {
        handleSequelizeError(res, error, "Error fetching appointments");
    }
};

// --------------------------------- //


// ------ VER CITAS POR ID (Con asociaciones) ------ //
export const getAppointmentById = async (req, res) => {
    try {
        const appointment = await Appointment.findByPk(req.params.id, {
            include: [
                { model: Customer, attributes: ['firstName', 'firstLastName'] },
                { model: Optometrist, attributes: ['firstName'] },
                { model: ExamType, attributes: ['name'] }
            ]
        });

        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        res.status(200).json(appointment);

    } catch (error) {
        handleSequelizeError(res, error, "Error fetching appointment by ID");
    }
};

// ------------------------------ // 


// ------ VER CITAS POR EL CLIENTE ------ //
export const getAppointmentsByCustomer = async (req, res) => {
    try {
        const appointments = await Appointment.findAll({
            where: { customerId: req.params.id },
            include: [
                { model: Optometrist, attributes: ['professionalCard', 'firstName'] },
                { model: ExamType, attributes: ['name'] }
            ],
            order: [['date', 'ASC'], ['time', 'ASC']]
        });

        res.status(200).json(appointments);

    } catch (error) {
        handleSequelizeError(res, error, "Error fetching customer's appointments");
    }
};
// -------------------------------------- //


// ------ CANCELACION DE LA CITA ------ //
export const cancelAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findByPk(req.params.id);

        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }
        
        if (appointment.status === 'cancelada') {
            return res.status(400).json({ message: "Appointment is already cancelled." });
        }

        appointment.status = "cancelada"; // actualizar estado
        await appointment.save();

        res.status(200).json({ message: "Appointment cancelled successfully" });

    } catch (error) {
        handleSequelizeError(res, error, "Error cancelling appointment");
    }
};
// ------------------------------------ //