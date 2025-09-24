
// apps/rule-builder/lib/db/models/Deployment.ts
import { Schema, model, models } from 'mongoose';

const DeploymentSchema = new Schema({
    name: { type: String, required: true },
    flowableId: String,
    ruleSetId: { type: Schema.Types.ObjectId, ref: 'RuleSet' },
    resources: [{
        name: String,
        type: { type: String, enum: ['dmn', 'bpmn', 'form'] },
        path: String,
        flowableResourceId: String
    }],
    status: {
        type: String,
        enum: ['pending', 'deployed', 'failed', 'deleted'],
        default: 'pending'
    },
    deployedBy: String,
    error: String,
    deploymentTime: Date,
    metadata: Schema.Types.Mixed
}, {
    timestamps: true
});

export const DeploymentModel = models.Deployment || model('Deployment', DeploymentSchema);