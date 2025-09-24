import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const bomData = await request.json();

        // Extract BOM summary
        const summary = extractBOMSummary(bomData);

        // Call Flowable process to validate
        const flowableUrl = process.env.FLOWABLE_API_URL || 'http://localhost:8080/flowable-rest';
        const response = await fetch(`${flowableUrl}/process-api/runtime/process-instances`, {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${Buffer.from(`${process.env.FLOWABLE_USER || 'admin'}:${process.env.FLOWABLE_PASSWORD || 'test'}`).toString('base64')}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                processDefinitionKey: 'bomValidationProcess',
                variables: [
                    { name: 'bomDetails', value: JSON.stringify(bomData) },
                    { name: 'orderType', value: bomData.order_type || 'new' }
                ]
            })
        });

        if (!response.ok) {
            throw new Error(`Validation failed: ${response.statusText}`);
        }

        const processData = await response.json();

        // Get process variables (validation results)
        const varsResponse = await fetch(
            `${flowableUrl}/process-api/runtime/process-instances/${processData.id}/variables`,
            {
                headers: {
                    'Authorization': `Basic ${Buffer.from(`${process.env.FLOWABLE_USER || 'admin'}:${process.env.FLOWABLE_PASSWORD || 'test'}`).toString('base64')}`
                }
            }
        );

        const variables = await varsResponse.json();

        return NextResponse.json({
            success: true,
            processId: processData.id,
            validationResults: variables
        });
    } catch (error) {
        console.error('Validation error:', error);
        return NextResponse.json(
            { error: 'Validation failed', details: error.message },
            { status: 500 }
        );
    }
}

function extractBOMSummary(bom: any) {
    const summary = {
        hasNetworkItem: false,
        hasCloudInternet: false,
        hasCompute: false,
        hasComputePaaS: false,
        hasStorage: false,
        orderType: bom.order_type || 'new'
    };

    if (bom.selections) {
        bom.selections.forEach((selection: any) => {
            const categoryName = selection.name?.toLowerCase();

            if (categoryName?.includes('network')) {
                summary.hasNetworkItem = true;

                // Check for cloud internet in products
                selection.products?.forEach((product: any) => {
                    if (product.product?.toLowerCase().includes('internet')) {
                        summary.hasCloudInternet = true;
                    }
                });
            }

            if (categoryName?.includes('compute')) {
                summary.hasCompute = true;
            }

            if (categoryName?.includes('paas')) {
                summary.hasComputePaaS = true;
            }

            if (categoryName?.includes('storage')) {
                // Check if storage quantity >= 50
                selection.products?.forEach((product: any) => {
                    product.planRows?.forEach((row: any) => {
                        if (row.quantity >= 50) {
                            summary.hasStorage = true;
                        }
                    });
                });
            }
        });
    }

    return summary;
}