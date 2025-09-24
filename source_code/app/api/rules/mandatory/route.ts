import { NextResponse } from 'next/server';
import { connectToDatabase } from '../../../../lib/mongodb';

export async function GET() {
    try {
        const { db } = await connectToDatabase();
        const rules = await db.collection('mandatory_rules').find({}).toArray();
        return NextResponse.json({ rules });
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to fetch rules' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const data = await request.json();
        const { db } = await connectToDatabase();

        const result = await db.collection('mandatory_rules').insertOne({
            ...data,
            createdAt: new Date(),
            updatedAt: new Date()
        });

        return NextResponse.json({
            success: true,
            id: result.insertedId
        });
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to save rules' },
            { status: 500 }
        );
    }
}
