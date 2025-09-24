
// apps/rule-builder/lib/db/models/ValidationLog.ts
import { Schema, model, models } from 'mongoose';

const ValidationLogSchema = new Schema({
    bomId: String,
    processInstanceId: String,
    deploymentId: { type: Schema.Types.ObjectId, ref: 'Deployment' },
    input: Schema.Types.Mixed,
    result: {
        valid: Boolean,
        errors: [{
            code: String,
            message: String,
            field: String,
            value: Schema.Types.Mixed,
            rule: String,
            severity: String
        }],
        warnings: [{
            code: String,
            message: String,
            field: String,
            suggestion: String
        }],
        info: [{
            code: String,
            message: String,
            field: String
        }],
        summary: {
            totalErrors: Number,
            totalWarnings: Number,
            totalInfo: Number,
            categories: Schema.Types.Mixed,
            recommendations: [String]
        }
    },
    executionTime: Number,
    metadata: Schema.Types.Mixed
}, {
    timestamps: true
});

export const ValidationLogModel = models.ValidationLog || model('ValidationLog', ValidationLogSchema);