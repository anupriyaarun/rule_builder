
// apps/rule-builder/lib/db/models/Rule.ts
import { Schema, model, models } from 'mongoose';
import { Rule, RuleType, ComparisonOperator, LogicalOperator } from '../../../lib/types';

const RuleConditionSchema = new Schema({
    field: { type: String, required: true },
    operator: {
        type: String,
        enum: Object.values(ComparisonOperator),
        required: true
    },
    value: Schema.Types.Mixed,
    dataType: {
        type: String,
        enum: ['string', 'number', 'boolean', 'array'],
        required: true
    },
    path: String
});

const RuleGroupSchema = new Schema({
    operator: {
        type: String,
        enum: Object.values(LogicalOperator),
        required: true
    },
    conditions: [Schema.Types.Mixed] // Can be RuleCondition or nested RuleGroup
});

const RuleActionSchema = new Schema({
    type: {
        type: String,
        enum: ['validation', 'calculation', 'requirement', 'alert'],
        required: true
    },
    severity: {
        type: String,
        enum: ['error', 'warning', 'info'],
        required: true
    },
    message: { type: String, required: true },
    field: String,
    value: Schema.Types.Mixed,
    formula: String
});

const RuleSchema = new Schema({
    name: { type: String, required: true },
    description: String,
    type: {
        type: String,
        enum: Object.values(RuleType),
        required: true
    },
    category: String,
    priority: { type: Number, default: 1 },
    enabled: { type: Boolean, default: true },
    conditions: { type: RuleGroupSchema, required: true },
    actions: [RuleActionSchema],
    metadata: {
        products: [String],
        categories: [String],
        tags: [String]
    }
}, {
    timestamps: true
});

export const RuleModel = models.Rule || model<Rule>('Rule', RuleSchema);
