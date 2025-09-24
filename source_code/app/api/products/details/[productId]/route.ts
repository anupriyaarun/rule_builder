import { NextResponse } from 'next/server';

export async function GET(
    request: Request,
    { params }: { params: { productId: string } }
) {
    const { productId } = params;

    // Mock data - replace with database query
    const productData = {
        status: "success",
        productDetails: {
            productName: productId,
            productId: productId
        },
        plans: [
            {
                planId: `${productId}-PLAN1`,
                planName: `${productId} Basic Plan`,
                description: "Basic configuration",
                features: ["Feature 1", "Feature 2"]
            },
            {
                planId: `${productId}-PLAN2`,
                planName: `${productId} Advanced Plan`,
                description: "Advanced configuration",
                features: ["Feature 1", "Feature 2", "Feature 3"]
            }
        ],
        addons: []
    };

    return NextResponse.json(productData);
}