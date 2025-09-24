import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export async function POST(request: Request) {
    try {
        const { files } = await request.json();

        // Create generated folder if it doesn't exist
        const generatedDir = path.join(process.cwd(), 'public', 'generated');
        await fs.mkdir(generatedDir, { recursive: true });

        const timestamp = Date.now();
        const filePaths: string[] = [];

        for (const file of files) {
            const filename = file.name || `${file.type}-${timestamp}.xml`;
            const filepath = path.join(generatedDir, filename);

            // Save file
            await fs.writeFile(filepath, file.content);
            filePaths.push(filepath);
        }

        return NextResponse.json({ success: true, filePaths });
    } catch (error) {
        console.error('Error saving files:', error);
        return NextResponse.json(
            { error: 'Failed to save files' },
            { status: 500 }
        );
    }
}