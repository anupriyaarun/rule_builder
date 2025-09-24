import { NextResponse } from 'next/server';

export async function GET() {
    // In production, fetch from your database
    const categories = {
        status: "success",
        categories: [
            { categoryId: "100002", categoryName: "Network", pseudoId: "CI_NETWORK" },
            { categoryId: "100004", categoryName: "Compute", pseudoId: "CI_COMPUTE" },
            { categoryId: "100008", categoryName: "Storage", pseudoId: "CI_STORAGE" },
            { categoryId: "100001", categoryName: "PaaS", pseudoId: "CI_PAAS" },
            { categoryId: "100006", categoryName: "Security", pseudoId: "CI_SECURITY" },
            { categoryId: "100010", categoryName: "Backup", pseudoId: "CI_BACKUP" }
        ]
    };

    return NextResponse.json(categories);
}