
// apps/rule-builder/lib/db/models/Product.ts
import { Schema, model, models } from 'mongoose';
import { ProductDetails } from '../../.././lib/types';

const PriceInfoSchema = new Schema({
    otc: Number,
    arc: Number,
    mrc: Number,
    hourly: Number
});

const ProductPlanSchema = new Schema({
    planName: { type: String, required: true },
    planId: { type: String, required: true },
    description: String,
    plan_pseudoId: String,
    planTypeTypeEnumId: String,
    uom: String,
    features: [String],
    listPrice: PriceInfoSchema,
    maxPrice: PriceInfoSchema,
    minPrice: PriceInfoSchema,
    costprice: PriceInfoSchema
});

const ProductAddonSchema = new Schema({
    productName: { type: String, required: true },
    productId: { type: String, required: true },
    productAssocTypeEnumId: String,
    pseudoId: String,
    productTypeEnumId: String,
    uom: String,
    features: [String],
    listPrice: PriceInfoSchema,
    maxPrice: PriceInfoSchema,
    minPrice: PriceInfoSchema
});

const ProductSchema = new Schema({
    productName: { type: String, required: true },
    pseudoId: { type: String, required: true, unique: true },
    productId: { type: String, required: true },
    description: String,
    category: String,
    parentCategory: String,
    plans: [ProductPlanSchema],
    addons: [ProductAddonSchema],
    isActive: { type: Boolean, default: true }
}, {
    timestamps: true
});

export const ProductModel = models.Product || model<ProductDetails>('Product', ProductSchema);