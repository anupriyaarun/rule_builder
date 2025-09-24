import { promises as fs } from 'fs';
import path from 'path';

export interface FileStorageOptions {
    baseDir?: string;
    subfolder?: string;
}

export class FileStorage {
    private baseDir: string;

    constructor(options: FileStorageOptions = {}) {
        this.baseDir = options.baseDir || path.join(process.cwd(), 'public', 'generated');
        if (options.subfolder) {
            this.baseDir = path.join(this.baseDir, options.subfolder);
        }
    }

    async ensureDirectory(): Promise<void> {
        await fs.mkdir(this.baseDir, { recursive: true });
    }

    async saveFile(filename: string, content: string): Promise<string> {
        await this.ensureDirectory();
        const filepath = path.join(this.baseDir, filename);
        await fs.writeFile(filepath, content, 'utf-8');
        return filepath;
    }

    async readFile(filename: string): Promise<string> {
        const filepath = path.join(this.baseDir, filename);
        return await fs.readFile(filepath, 'utf-8');
    }

    async listFiles(extension?: string): Promise<string[]> {
        await this.ensureDirectory();
        const files = await fs.readdir(this.baseDir);

        if (extension) {
            return files.filter(file => file.endsWith(extension));
        }

        return files;
    }

    async deleteFile(filename: string): Promise<void> {
        const filepath = path.join(this.baseDir, filename);
        await fs.unlink(filepath);
    }

    async getFilePath(filename: string): Promise<string> {
        return path.join(this.baseDir, filename);
    }

    async fileExists(filename: string): Promise<boolean> {
        try {
            const filepath = path.join(this.baseDir, filename);
            await fs.access(filepath);
            return true;
        } catch {
            return false;
        }
    }

    async getFileStats(filename: string) {
        const filepath = path.join(this.baseDir, filename);
        return await fs.stat(filepath);
    }
}