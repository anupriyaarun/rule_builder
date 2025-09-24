import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    try {
        // In production, fetch from your MongoDB database
        // For now, returning mock data based on provided structure
        const products = {
            status: 'success',
            products: [
                {
                    productName: 'Shared Firewall',
                    pseudoId: 'STANDARDFIREWALL',
                    productId: 'STANDARDFIREWALL',
                    category: 'Shared Firewall',
                    parentCategory: 'Network'
                },
                {
                    productName: 'VPI-HA',
                    pseudoId: 'VPI-HA',
                    productId: 'VPI-HA',
                    category: 'VPI-HA',
                    parentCategory: 'Compute'
                }
            ]
        };

        return NextResponse.json(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        return NextResponse.json(
            { error: 'Failed to fetch products' },
            { status: 500 }
        );
    }
}