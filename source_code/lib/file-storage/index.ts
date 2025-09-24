// apps/rule-builder/lib/file-storage/index.ts
import fs from 'fs/promises';
import path from 'path';
import { GeneratedFile } from '../../lib/types';
import { v4 as uuidv4 } from 'uuid';

export class FileStorage {
    private basePath: string;

    constructor(basePath?: string) {
        this.basePath = basePath || path.join(process.cwd(), 'public', 'generated');
    }

    /**
     * Ensure directory structure exists
     */
    async ensureDirectories(): Promise<void> {
        const dirs = ['dmn', 'bpmn', 'deployments'].map(dir =>
            path.join(this.basePath, dir)
        );

        for (const dir of dirs) {
            await fs.mkdir(dir, { recursive: true });
        }
    }

    /**
     * Save a file
     */
    async saveFile(
        content: string,
        type: 'dmn' | 'bpmn' | 'deployment',
        name?: string,
        metadata?: Record<string, any>
    ): Promise<GeneratedFile> {
        await this.ensureDirectories();

        const fileId = uuidv4();
        const fileName = name || `${type}_${Date.now()}.xml`;
        const filePath = path.join(this.basePath, type, fileName);

        await fs.writeFile(filePath, content, 'utf-8');

        const stats = await fs.stat(filePath);

        const file: GeneratedFile = {
            id: fileId,
            name: fileName,
            type,
            path: filePath.replace(process.cwd() + '/public', ''),
            size: stats.size,
            createdAt: new Date(),
            metadata
        };

        // Save metadata
        const metadataPath = path.join(this.basePath, type, `${fileName}.meta.json`);
        await fs.writeFile(metadataPath, JSON.stringify(file, null, 2), 'utf-8');

        return file;
    }

    /**
     * Get a file
     */
    async getFile(type: string, name: string): Promise<GeneratedFile | null> {
        try {
            const filePath = path.join(this.basePath, type, name);
            const metadataPath = path.join(this.basePath, type, `${name}.meta.json`);

            const content = await fs.readFile(filePath, 'utf-8');
            const metadata = await fs.readFile(metadataPath, 'utf-8');

            const file = JSON.parse(metadata) as GeneratedFile;
            file.content = content;

            return file;
        } catch (error) {
            console.error('File not found:', error);
            return null;
        }
    }

    /**
     * List files
     */
    async listFiles(type?: 'dmn' | 'bpmn' | 'deployment'): Promise<GeneratedFile[]> {
        await this.ensureDirectories();

        const types = type ? [type] : ['dmn', 'bpmn', 'deployment'] as const;
        const files: GeneratedFile[] = [];

        for (const t of types) {
            const dir = path.join(this.basePath, t);
            const entries = await fs.readdir(dir);

            for (const entry of entries) {
                if (entry.endsWith('.meta.json')) {
                    const metadataPath = path.join(dir, entry);
                    const metadata = await fs.readFile(metadataPath, 'utf-8');
                    files.push(JSON.parse(metadata));
                }
            }
        }

        return files.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }

    /**
     * Delete a file
     */
    async deleteFile(type: string, name: string): Promise<boolean> {
        try {
            const filePath = path.join(this.basePath, type, name);
            const metadataPath = path.join(this.basePath, type, `${name}.meta.json`);

            await fs.unlink(filePath);
            await fs.unlink(metadataPath);

            return true;
        } catch (error) {
            console.error('Failed to delete file:', error);
            return false;
        }
    }
}
