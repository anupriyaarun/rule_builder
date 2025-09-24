// apps/rule-builder/lib/db/repositories/DeploymentRepository.ts
import { connectDB } from '../mongodb';
import { DeploymentModel } from '../models/Deployment';
import { RuleSetModel } from '../models/RuleSet';

export class DeploymentRepository {
    async findAll(filters?: any): Promise<any[]> {
        await connectDB();
        return DeploymentModel.find(filters || {})
            .populate('ruleSetId')
            .sort({ createdAt: -1 });
    }

    async findById(id: string): Promise<any> {
        await connectDB();
        return DeploymentModel.findById(id).populate('ruleSetId');
    }

    async create(deployment: any): Promise<any> {
        await connectDB();
        return DeploymentModel.create(deployment);
    }

    async updateStatus(id: string, status: string, error?: string): Promise<any> {
        await connectDB();
        const updates: any = { status };
        if (error) updates.error = error;
        if (status === 'deployed') updates.deploymentTime = new Date();

        return DeploymentModel.findByIdAndUpdate(id, updates, { new: true });
    }

    async findByFlowableId(flowableId: string): Promise<any> {
        await connectDB();
        return DeploymentModel.findOne({ flowableId }).populate('ruleSetId');
    }

    async getDeploymentStats(): Promise<any> {
        await connectDB();
        const stats = await DeploymentModel.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        return stats.reduce((acc, stat) => {
            acc[stat._id] = stat.count;
            return acc;
        }, {});
    }
}