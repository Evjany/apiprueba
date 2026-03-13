// src/models/product.model.js
import { Model, DataTypes } from "sequelize";
import sequelize from "../config/connect.db.js";

class Product extends Model {}

Product.init({
  id: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true, 
    field: "id" 
  },
  nameProduct: { 
    type: DataTypes.STRING(100), 
    allowNull: false, // MEJORA: El nombre no puede ser nulo
    unique: true, // MEJORA: El nombre de producto debe ser único
    field: "name_product" 
  },
  stock: { 
    type: DataTypes.INTEGER, 
    allowNull: false, // MEJORA: El stock no puede ser nulo
    defaultValue: 0, // MEJORA: Asume un stock inicial de 0
    field: "stock" 
  },
  unitPrice: { 
    type: DataTypes.FLOAT, 
    allowNull: false, // MEJORA: El precio es obligatorio
    field: "unit_price" 
  },
  status: { 
    type: DataTypes.STRING(40), 
    defaultValue: 'ACTIVE', // MEJORA: Asume un estado por defecto
    field: "status" 
  },
  categoryId: { 
    type: DataTypes.INTEGER, // Consistente con Category PK
    allowNull: false, // MEJORA: Un producto debe tener una categoría
    field: "category_id" // CORRECCIÓN: Usando snake_case estándar
  } 
}, {
  sequelize,
  modelName: "Product",
  tableName: "product",
  timestamps: false,
  freezeTableName: true // AGREGADO: Para evitar pluralización
});

export default Product;