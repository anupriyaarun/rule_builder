
// apps/rule-builder/lib/db/models/RuleSet.ts
import { Schema, model, models } from 'mongoose';
import { RuleSet } from '../../../lib/types';

const RuleSetSchema = new Schema({
    name: { type: String, required: true },
    description: String,
    version: { type: String, required: true },
    rules: [{ type: Schema.Types.ObjectId, ref: 'Rule' }],
    enabled: { type: Boolean, default: true },
    deploymentStatus: {
        type: String,
        enum: ['draft', 'deployed', 'pending'],
        default: 'draft'
    }
}, {
    timestamps: true
});

export const RuleSetModel = models.RuleSet || model<RuleSet>('RuleSet', RuleSetSchema);
