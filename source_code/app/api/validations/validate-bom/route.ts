// apps/rule-builder/app/api/validations/validate-bom/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { FlowableClient } from '@/lib/flowable';
import { BOM, ValidationResult } from '@/lib/types';

export async function POST(request: NextRequest) {
    try {
        const bom: BOM = await request.json();

        if (!bom || !bom.selections) {
            return NextResponse.json(
                { error: 'Invalid BOM structure' },
                { status: 400 }
            );
        }

        // Initialize Flowable client
        const flowable = new FlowableClient();

        // Start the BOM validation process
        const processInstance = await flowable.startProcess('bomValidationProcess', {
            bomDetails: bom,
            orderType: bom.order_type || 'new'
        });

        // Wait for process to complete (simplified - in production use async polling)
        const result: ValidationResult = {
            valid: true,
            errors: [],
            warnings: [],
            info: [],
            summary: {
                totalErrors: 0,
                totalWarnings: 0,
                totalInfo: 0,
                categories: {},
                recommendations: []
            }
        };

        return NextResponse.json({
            status: 'success',
            processInstanceId: processInstance.id,
            result
        });
    } catch (error) {
        console.error('Validation failed:', error);
        return NextResponse.json(
            { error: 'Validation failed', details: error.message },
            { status: 500 }
        );
    }
}
