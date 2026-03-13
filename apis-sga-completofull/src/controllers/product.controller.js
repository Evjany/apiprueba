// src/controllers/product.controller.js
import Product from "../models/product.model.js";
import Category from "../models/category.model.js";

// ----------------------------------------------------
// UTILITY: Manejador de Errores para Consistencia
// ----------------------------------------------------
const handleSequelizeError = (res, error, defaultMessage) => {
    // 409 Conflict: Problemas de unicidad (e.g., product_name ya existe)
    if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({ 
            message: "Conflict: The data is already registered (Product Name/SKU).", 
            details: error.errors.map(err => err.message) 
        });
    }
    // 400 Bad Request: Fallo en la validación (allowNull: false, o tipo de dato)
    if (error.name === 'SequelizeValidationError') {
        return res.status(400).json({ 
            message: "Validation failed: Missing or incorrect data (Price/Stock must be numbers).", 
            details: error.errors.map(err => err.message) 
        });
    }
    // 409 Conflict: Violación de Clave Foránea (Al intentar borrar un producto con ventas)
    if (error.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(409).json({ 
            message: "Conflict: Cannot delete or update the product due to associated sales records.", 
            details: "This product is associated with existing sales (SaleProduct)."
        });
    }
    
    // 500 Internal Server Error para otros errores
    console.error("Sequelize Error:", error);
    return res.status(500).json({ 
        message: defaultMessage, 
        error: error.message
    });
};


// ------ VER PRODUCTOS (con asociación a Category) ------ //
export const getProducts = async (req, res) => {
    try {
        const products = await Product.findAll({
            include: { model: Category },
        });
        res.status(200).json(products);
    } catch (error) {
        handleSequelizeError(res, error, "Error fetching products");
    }
};
// --------------------------- //


// ------ VER PRODUCTOS POR ID (con asociación a Category) ------ //
export const getProductById = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id, {
            include: { model: Category },
        });

        if (!product) return res.status(404).json({ message: "Product not found" });

        res.status(200).json(product);
    } catch (error) {
        handleSequelizeError(res, error, "Error fetching product by ID");
    }
};
// ---------------------------------- //


// ------ CREAR UN PRODUCTO ------ //
export const createProduct = async (req, res) => {
    try {
        // Renombrando variables para mayor claridad y consistencia (asumiendo camelCase en modelo)
        const { nameProduct, unitPrice, stock, categoryId } = req.body; 

        // 1. Validación de campos requeridos (ejemplo)
        if (!nameProduct || unitPrice === undefined || stock === undefined || !categoryId) {
            return res.status(400).json({ message: "Missing required fields (Name, Price, Stock, Category ID)." });
        }
        
        // 2. Validación de FK: Verificar si la categoría existe
        const categoryExists = await Category.findByPk(categoryId);
        if (!categoryExists) {
            return res.status(400).json({ message: "The specified Category ID does not exist." });
        }

        // 3. Crear producto
        const newProduct = await Product.create({
            nameProduct, // Asumiendo este nombre en el modelo
            unitPrice,   // Asumiendo este nombre en el modelo
            stock,
            categoryId,  // Asumiendo este nombre en el modelo
            is_active: true // Asumiendo que se crea activo
        });

        res.status(201).json(newProduct);
    } catch (error) {
        handleSequelizeError(res, error, "Error creating product");
    }
};
// ------------------------------- //


// ------ ACTUALIZAR UN PRODUCTO ------ //
export const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) return res.status(404).json({ message: "Product not found" });

        // Validación opcional: Si se actualiza categoryId, verificar que existe
        if (req.body.categoryId) {
            const categoryExists = await Category.findByPk(req.body.categoryId);
            if (!categoryExists) {
                return res.status(400).json({ message: "The specified Category ID does not exist." });
            }
        }

        const updatedProduct = await product.update(req.body);

        res.status(200).json(updatedProduct);
    } catch (error) {
        handleSequelizeError(res, error, "Error updating product");
    }
};
// ------------------------------------ //


// ------ ELIMINAR UN PRODUCTO (Hard Delete o Soft Delete) ------ //
export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) return res.status(404).json({ message: "Product not found" });

        // Sugerencia: Usar Soft Delete (is_active: false) si el producto ya fue vendido
        // Si el modelo NO tiene is_active:
        await product.destroy(); 
        res.status(200).json({ message: "Product deleted successfully" });

        /*
        // Si el modelo SÍ tiene is_active (Borrado Lógico)
        await product.update({ is_active: false });
        res.status(200).json({ message: "Product deactivated successfully" });
        */
        
    } catch (error) {
        // Esto capturará si el producto tiene ventas asociadas (ForeignKeyConstraintError)
        handleSequelizeError(res, error, "Error deleting product");
    }
};
// ---------------------------------- //