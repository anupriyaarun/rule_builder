import { NextRequest, NextResponse } from 'next/server';
import { DMNGenerator } from '../../../../lib/dmn-generator';
import { FileStorage } from '../../../../lib/file-storage';
import { RuleSet } from '../../../../lib/types';

export async function POST(request: NextRequest) {
    try {
        const { rules } = await request.json();

        if (!rules || rules.length === 0) {
            return NextResponse.json(
                { error: 'No rules provided' },
                { status: 400 }
            );
        }

        // Create rule set
        const ruleSet: RuleSet = {
            id: Date.now().toString(),
            name: 'BOM Validation Rules',
            description: 'Generated DMN from Rule Builder',
            version: '1.0.0',
            rules,
            enabled: true,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        // Generate DMN
        const generator = new DMNGenerator();
        const dmn = generator.generateDMN(ruleSet);

        // Save file
        const storage = new FileStorage();
        const filename = `dmn_rules_${Date.now()}.xml`;
        const file = await storage.saveFile(dmn, 'dmn', filename, {
            ruleSetId: ruleSet.id,
            ruleCount: rules.length
        });

        return NextResponse.json({
            status: 'success',
            dmn,
            filename,
            file
        });
    } catch (error) {
        console.error('Error generating DMN:', error);
        return NextResponse.json(
            { error: 'Failed to generate DMN', details: error.message },
            { status: 500 }
        );
    }
}
