import { NextResponse } from 'next/server';
import FormData from 'form-data';
import { promises as fs } from 'fs';

export async function POST(request: Request) {
    try {
        const { deploymentName, files } = await request.json();

        // Create form data for Flowable deployment
        const form = new FormData();
        form.append('deploymentName', deploymentName);

        // Add files to form
        for (const filepath of files) {
            const fileContent = await fs.readFile(filepath);
            const filename = filepath.split('/').pop();
            form.append('deployment', fileContent, filename);
        }

        // Deploy to Flowable (adjust URL for your Flowable instance)
        const flowableUrl = process.env.FLOWABLE_API_URL || 'http://localhost:8082/flowable-ui';
        const response = await fetch(`${flowableUrl}/dmn-api/dmn-repository/deployments`, {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${Buffer.from(`${process.env.FLOWABLE_USER || 'admin'}:${process.env.FLOWABLE_PASSWORD || 'test'}`).toString('base64')}`
            },
            body: form
        });

        if (!response.ok) {
            throw new Error(`Flowable deployment failed: ${response.statusText}`);
        }

        const deploymentData = await response.json();

        return NextResponse.json({
            success: true,
            id: deploymentData.id,
            name: deploymentData.name,
            deploymentTime: deploymentData.deploymentTime
        });
    } catch (error) {
        console.error('Deployment error:', error);
        return NextResponse.json(
            { error: 'Deployment failed', details: error.message },
            { status: 500 }
        );
    }
}