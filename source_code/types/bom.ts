export interface BOMItem {
    id: string;
    product: string;
    subProduct: string;
    planRows: PlanRow[];
    details?: ProductDetails;
    mandatoryProducts?: string[];
}

export interface PlanRow {
    id: string;
    selectedPlan: string;
    quantity: number;
    selectedMandatoryPlan?: string;
    selectedAddOns?: AddOn[];
    selectedOs?: OSSelection[];
    dbService?: DBService[];
    osType?: string;
    powerOnPeriod?: number;
    individual_otc?: number;
    individual_arc?: number;
    total_otc?: number;
    total_arc?: number;
}

export interface AddOn {
    name: string;
    quantity: number;
    productId: string;
    pseudoId: string;
}

export interface OSSelection {
    name: string;
    quantity: number;
}

export interface DBService {
    name: string;
    quantity: number;
}

export interface ProductDetails {
    status: string;
    productDetails: {
        productName: string;
        pseudoId: string;
        productId: string;
        category: string;
        parentCategory: string;
    };
    plans: Plan[];
    addons: ProductAddOn[];
}

export interface Plan {
    planName: string;
    planId: string;
    description: string;
    features: string[];
    listPrice: PriceInfo;
    minPrice?: PriceInfo;
    maxPrice?: PriceInfo;
    costprice?: PriceInfo;
}

export interface PriceInfo {
    otc: number;
    arc: number;
    mrc: number;
    hourly: number;
}

export interface ProductAddOn {
    productName: string;
    productId: string;
    pseudoId: string;
    features: string[];
    listPrice: PriceInfo;
    minPrice?: PriceInfo;
    maxPrice?: PriceInfo;
}

export interface BOM {
    order_type?: string;
    selections: {
        name: string;
        products: BOMItem[];
    }[];
}

export interface ValidationResult {
    isValid: boolean;
    errors: ValidationError[];
    warnings: ValidationWarning[];
    recommendations: string[];
}

export interface ValidationError {
    field: string;
    message: string;
    severity: 'error' | 'critical';
    rule: string;
}

export interface ValidationWarning {
    field: string;
    message: string;
    rule: string;
}