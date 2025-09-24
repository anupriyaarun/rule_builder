import { NextRequest, NextResponse } from 'next/server';
import { FlowableClient } from '../../../../lib/flowable';
import { FileStorage } from '../../../../lib/file-storage';

export async function POST(request: NextRequest) {
    try {
        const { resources, deploymentName } = await request.json();

        if (!resources || resources.length === 0) {
            return NextResponse.json(
                { error: 'No resources provided' },
                { status: 400 }
            );
        }

        // Initialize Flowable client
        const flowable = new FlowableClient();

        // Deploy to Flowable
        const deployment = await flowable.deploy(resources, deploymentName);

        // Save deployment info
        const storage = new FileStorage();
        await storage.saveFile(
            JSON.stringify(deployment, null, 2),
            'deployment',
            `deployment_${deployment.id}.json`,
            {
                deploymentId: deployment.id,
                resourceCount: resources.length
            }
        );

        return NextResponse.json({
            status: 'success',
            deployment
        });
    } catch (error) {
        console.error('Deployment failed:', error);
        return NextResponse.json(
            { error: 'Deployment failed', details: error.message },
            { status: 500 }
        );
    }
}