
// apps/rule-builder/lib/db/repositories/RuleRepository.ts
import { connectDB } from '../mongodb';
import { RuleModel } from '../models/Rule';
import { Rule } from '../../../lib/types';

export class RuleRepository {
    async findAll(filters?: any): Promise<Rule[]> {
        await connectDB();
        return RuleModel.find(filters || {}).sort({ createdAt: -1 });
    }

    async findById(id: string): Promise<Rule | null> {
        await connectDB();
        return RuleModel.findById(id);
    }

    async create(rule: Partial<Rule>): Promise<Rule> {
        await connectDB();
        return RuleModel.create(rule);
    }

    async update(id: string, updates: Partial<Rule>): Promise<Rule | null> {
        await connectDB();
        return RuleModel.findByIdAndUpdate(id, updates, { new: true });
    }

    async delete(id: string): Promise<boolean> {
        await connectDB();
        const result = await RuleModel.findByIdAndDelete(id);
        return !!result;
    }

    async findByType(type: string): Promise<Rule[]> {
        await connectDB();
        return RuleModel.find({ type });
    }

    async findByCategory(category: string): Promise<Rule[]> {
        await connectDB();
        return RuleModel.find({ 'metadata.categories': category });
    }

    async findByProduct(productId: string): Promise<Rule[]> {
        await connectDB();
        return RuleModel.find({ 'metadata.products': productId });
    }

    async toggleEnabled(id: string): Promise<Rule | null> {
        await connectDB();
        const rule = await RuleModel.findById(id);
        if (rule) {
            rule.enabled = !rule.enabled;
            return rule.save();
        }
        return null;
    }
}