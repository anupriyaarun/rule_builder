

// apps/rule-builder/lib/db/models/Category.ts
import { Schema, model, models } from 'mongoose';
import { Category } from '../../../lib/types';

const ChildCategorySchema = new Schema({
    childCategoryId: String,
    childCategoryName: String,
    description: String,
    pseudoId: String
});

const SubCategorySchema = new Schema({
    subCategoryId: String,
    subCategoryName: String,
    subCategory_pseudoId: String,
    childCategories: [ChildCategorySchema],
    recommendedService: Number
});

const CategorySchema = new Schema({
    categoryId: { type: String, required: true, unique: true },
    categoryName: { type: String, required: true },
    pseudoId: String,
    description: String,
    SubCategories: [SubCategorySchema],
    isActive: { type: Boolean, default: true }
}, {
    timestamps: true
});

export const CategoryModel = models.Category || model<Category>('Category', CategorySchema);