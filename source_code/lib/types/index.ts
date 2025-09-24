// apps/rule-builder/lib/types/index.ts

// Product Catalog Types
export interface Category {
    categoryId: string;
    categoryName: string;
    pseudoId: string;
    description?: string;
    SubCategories?: SubCategory[];
}

export interface SubCategory {
    subCategoryId: string;
    subCategoryName: string;
    subCategory_pseudoId: string;
    childCategories?: ChildCategory[];
    recommendedService?: number;
}

export interface ChildCategory {
    childCategoryId: string;
    childCategoryName: string;
    description: string;
    pseudoId: string;
}

export interface ProductPlan {
    planName: string;
    planId: string;
    description: string;
    plan_pseudoId: string;
    planTypeTypeEnumId: string;
    uom: string;
    features: string[];
    listPrice?: PriceInfo;
    maxPrice?: PriceInfo;
    minPrice?: PriceInfo;
    costprice?: PriceInfo;
}

export interface PriceInfo {
    otc?: number;
    arc?: number;
    mrc?: number;
    hourly?: number;
}

export interface ProductAddon {
    productName: string;
    productId: string;
    productAssocTypeEnumId: string;
    pseudoId: string;
    productTypeEnumId: string;
    uom: string;
    features: string[];
    listPrice?: PriceInfo;
    maxPrice?: PriceInfo;
    minPrice?: PriceInfo;
}

export interface ProductDetails {
    productName: string;
    pseudoId: string;
    productId: string;
    description?: string;
    category: string;
    parentCategory: string;
    plans?: ProductPlan[];
    addons?: ProductAddon[];
}

// BOM Types
export interface BOMItem {
    id: string;
    selectedPlan: string;
    quantity: number;
    selectedMandatoryPlan?: string;
    osType?: string;
    selectedOs?: Array<{ name: string; quantity: number }>;
    dbService?: Array<{ name: string; quantity: number }>;
    selectedAddOns?: Array<{
        name: string;
        quantity: number;
        productId: string;
        pseudoId: string;
    }>;
    powerOnPeriod?: number;
    individual_otc?: number;
    individual_arc?: number;
    total_otc?: number;
    total_arc?: number;
}

export interface BOMProduct {
    _id: string;
    product: string;
    subProduct: string;
    planRows: BOMItem[];
    details?: any;
    subcategoryId: string;
    mandatoryProducts?: string[] | null;
}

export interface BOMCategory {
    name: string;
    products: BOMProduct[];
}

export interface BOM {
    selections: BOMCategory[];
    order_type?: 'new' | 'existing';
}

// Rule Engine Types
export enum RuleType {
    MANDATORY = 'mandatory',
    DEPENDENCY = 'dependency',
    MIN_MAX = 'min_max',
    RATIO = 'ratio',
    CONDITIONAL = 'conditional',
    AGGREGATION = 'aggregation'
}

export enum ComparisonOperator {
    EQUALS = '==',
    NOT_EQUALS = '!=',
    GREATER_THAN = '>',
    GREATER_THAN_EQUALS = '>=',
    LESS_THAN = '<',
    LESS_THAN_EQUALS = '<=',
    CONTAINS = 'contains',
    NOT_CONTAINS = 'not_contains'
}

export enum LogicalOperator {
    AND = 'AND',
    OR = 'OR',
    NOT = 'NOT'
}

export interface RuleCondition {
    field: string;
    operator: ComparisonOperator;
    value: any;
    dataType: 'string' | 'number' | 'boolean' | 'array';
    path?: string; // JSON path for nested fields
}

export interface RuleGroup {
    operator: LogicalOperator;
    conditions: (RuleCondition | RuleGroup)[];
}

export interface RuleAction {
    type: 'validation' | 'calculation' | 'requirement' | 'alert';
    severity: 'error' | 'warning' | 'info';
    message: string;
    field?: string;
    value?: any;
    formula?: string;
}

export interface Rule {
    id: string;
    name: string;
    description: string;
    type: RuleType;
    category?: string;
    priority: number;
    enabled: boolean;
    conditions: RuleGroup;
    actions: RuleAction[];
    metadata?: {
        products?: string[];
        categories?: string[];
        tags?: string[];
    };
    createdAt: Date;
    updatedAt: Date;
}

export interface RuleSet {
    id: string;
    name: string;
    description: string;
    version: string;
    rules: Rule[];
    enabled: boolean;
    deploymentStatus?: 'draft' | 'deployed' | 'pending';
    createdAt: Date;
    updatedAt: Date;
}

// DMN Types
export interface DMNDecisionTable {
    id: string;
    name: string;
    hitPolicy: 'FIRST' | 'UNIQUE' | 'PRIORITY' | 'ANY' | 'COLLECT' | 'RULE_ORDER' | 'OUTPUT_ORDER';
    inputs: DMNInput[];
    outputs: DMNOutput[];
    rules: DMNRule[];
}

export interface DMNInput {
    id: string;
    label: string;
    expression: string;
    typeRef: 'string' | 'number' | 'boolean' | 'date';
}

export interface DMNOutput {
    id: string;
    label: string;
    name: string;
    typeRef: 'string' | 'number' | 'boolean' | 'date';
}

export interface DMNRule {
    id: string;
    inputEntries: DMNInputEntry[];
    outputEntries: DMNOutputEntry[];
    annotation?: string;
}

export interface DMNInputEntry {
    inputId: string;
    text: string; // FEEL expression
}

export interface DMNOutputEntry {
    outputId: string;
    text: string; // Output value or expression
}

// Flowable Integration Types
export interface FlowableDeployment {
    id: string;
    name: string;
    category?: string;
    tenantId?: string;
    deploymentTime: Date;
    resources: FlowableResource[];
}

export interface FlowableResource {
    id: string;
    name: string;
    type: 'dmn' | 'bpmn' | 'form';
    content: string;
}

export interface FlowableDecisionExecution {
    id: string;
    definitionId: string;
    definitionKey: string;
    variables: Record<string, any>;
    result: any;
    executionTime: Date;
}

// Validation Types
export interface ValidationResult {
    valid: boolean;
    errors: ValidationError[];
    warnings: ValidationWarning[];
    info: ValidationInfo[];
    summary: ValidationSummary;
}

export interface ValidationError {
    code: string;
    message: string;
    field?: string;
    value?: any;
    rule?: string;
    severity: 'critical' | 'error';
}

export interface ValidationWarning {
    code: string;
    message: string;
    field?: string;
    suggestion?: string;
}

export interface ValidationInfo {
    code: string;
    message: string;
    field?: string;
}

export interface ValidationSummary {
    totalErrors: number;
    totalWarnings: number;
    totalInfo: number;
    categories: Record<string, {
        errors: number;
        warnings: number;
        info: number;
    }>;
    recommendations: string[];
}

// File Storage Types
export interface GeneratedFile {
    id: string;
    name: string;
    type: 'dmn' | 'bpmn' | 'deployment';
    path: string;
    content?: string;
    size: number;
    createdAt: Date;
    deployedAt?: Date;
    deploymentId?: string;
    metadata?: Record<string, any>;
}

// API Response Types
export interface ApiResponse<T> {
    status: 'success' | 'error';
    data?: T;
    error?: {
        code: string;
        message: string;
        details?: any;
    };
    metadata?: {
        timestamp: Date;
        version: string;
        requestId?: string;
    };
}


export interface MandatoryRule {
    id: string;
    category: string;
    categoryId: string;
    subcategory?: string;
    subcategoryId?: string;
    product?: string;
    productId?: string;
    orderType: string;
    minQuantity: number;
    enabled: boolean;
    condition: string;
}

export interface RuleConfiguration {
    rules: MandatoryRule[];
    dmn: string;
    bpmn: string;
    createdAt: string;
    updatedAt?: string;
}

export interface BOMSelection {
    name: string;
    products: Array<{
        product: string;
        subProduct?: string;
        planRows: Array<{
            selectedPlan: string;
            quantity: number;
            selectedMandatoryPlan?: string;
            selectedAddOns?: Array<any>;
        }>;
    }>;
}

export interface BOMData {
    order_type?: string;
    selections: BOMSelection[];
}

export interface ValidationResult {
    isValid: boolean;
    result: string;
    category?: string;
    severity?: string;
}