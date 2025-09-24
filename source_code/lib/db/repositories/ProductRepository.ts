

// apps/rule-builder/lib/db/repositories/ProductRepository.ts
import { connectDB } from '../mongodb';
import { ProductModel } from '../models/Product';
import { CategoryModel } from '../models/Category';
import { ProductDetails, Category } from '../../../lib/types';

export class ProductRepository {
    async findAllProducts(): Promise<ProductDetails[]> {
        await connectDB();
        return ProductModel.find({ isActive: true });
    }

    async findProductById(id: string): Promise<ProductDetails | null> {
        await connectDB();
        return ProductModel.findById(id);
    }

    async findProductByPseudoId(pseudoId: string): Promise<ProductDetails | null> {
        await connectDB();
        return ProductModel.findOne({ pseudoId });
    }

    async createProduct(product: Partial<ProductDetails>): Promise<ProductDetails> {
        await connectDB();
        return ProductModel.create(product);
    }

    async updateProduct(id: string, updates: Partial<ProductDetails>): Promise<ProductDetails | null> {
        await connectDB();
        return ProductModel.findByIdAndUpdate(id, updates, { new: true });
    }

    async findProductsByCategory(category: string): Promise<ProductDetails[]> {
        await connectDB();
        return ProductModel.find({ category, isActive: true });
    }

    async findAllCategories(): Promise<Category[]> {
        await connectDB();
        return CategoryModel.find({ isActive: true });
    }

    async findCategoryById(categoryId: string): Promise<Category | null> {
        await connectDB();
        return CategoryModel.findOne({ categoryId });
    }

    async createCategory(category: Partial<Category>): Promise<Category> {
        await connectDB();
        return CategoryModel.create(category);
    }

    async updateCategory(id: string, updates: Partial<Category>): Promise<Category | null> {
        await connectDB();
        return CategoryModel.findByIdAndUpdate(id, updates, { new: true });
    }

    async syncProductsFromAPI(products: ProductDetails[]): Promise<void> {
        await connectDB();

        for (const product of products) {
            await ProductModel.findOneAndUpdate(
                { pseudoId: product.pseudoId },
                product,
                { upsert: true, new: true }
            );
        }
    }

    async syncCategoriesFromAPI(categories: Category[]): Promise<void> {
        await connectDB();

        for (const category of categories) {
            await CategoryModel.findOneAndUpdate(
                { categoryId: category.categoryId },
                category,
                { upsert: true, new: true }
            );
        }
    }
}