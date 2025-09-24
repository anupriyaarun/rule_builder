
export type ComparisonOperator =
    | '==' | '!=' | '<' | '<=' | '>' | '>='
    | 'contains' | 'startsWith' | 'endsWith'
    | 'in' | 'notIn' | 'exists' | 'notExists';
export type LogicalOperator = 'AND' | 'OR';
export type DataType = 'string' | 'number' | 'boolean' | 'array' | 'object';
export type HitPolicy = 'UNIQUE' | 'FIRST' | 'COLLECT' | 'ANY' | 'PRIORITY' | 'RULE_ORDER';
export interface RuleInput {
    id: string;
    label: string;
    expression: string;
    typeRef: DataType;
    source?: 'bom' | 'computed' | 'constant';
}
export interface RuleCondition {
    id: string;
    field: string;
    operator: ComparisonOperator;
    value: any;
    dataType: DataType;
    logicalOperator?: LogicalOperator;
    nestedConditions?: RuleCondition[];
}
export interface RuleOutput {
    id: string;
    outputField: string;
    outputValue: any;
    outputType: DataType;
    calculation?: string;
}
export interface ValidationRule {
    id: string;
    name: string;
    description: string;
    category: 'mandatory' | 'constraint' | 'calculation' | 'conditional';
    hitPolicy: HitPolicy;
    inputs: RuleInput[];
    conditions: RuleCondition[];
    outputs: RuleOutput[];
    enabled: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export interface RuleSet {
    id: string;
    name: string;
    description: string;
    rules: ValidationRule[];
    version: string;
    createdAt: Date;
    updatedAt: Date;
}
