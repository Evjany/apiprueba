import { Router } from "express";
// Aqui se importan las funciones que creamos para el crud de productos //
import { getProducts, getProductById, createProduct, updateProduct, deleteProduct } from "../controllers/product.controller.js";

// --- CREACION DE RUTAS --- //
// get: Obtener
// post: Crear datos
// put: Actualizar
// delete: Eliminar

const router = Router();

// Rutas de Colección (CRUD General)
router.get("/products", getProducts); // Todos los productos
router.post("/products", createProduct); // Crear productos

// Rutas de Recurso Específico (CRUD por ID)
// CORRECCIÓN: Se añade el '/' antes de :id
router.get("/products/:id", getProductById); // Producto por id
router.put("/products/:id", updateProduct); // Actualizar un producto
router.delete("/products/:id", deleteProduct); // Eliminar un producto

// Exportar las rutas para que apareza en el app.js
export default router;