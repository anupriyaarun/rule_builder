// apps/rule-builder/lib/flowable/index.ts
import axios, { AxiosInstance } from 'axios';
import FormData from 'form-data';
import {
    FlowableDeployment,
    FlowableResource,
    FlowableDecisionExecution,
    ApiResponse
} from '../../lib/types';

export class FlowableClient {
    private client: AxiosInstance;
    private baseURL: string;

    constructor(config?: {
        baseURL?: string;
        username?: string;
        password?: string;
    }) {
        this.baseURL = config?.baseURL || process.env.FLOWABLE_BASE_URL || 'http://localhost:8082/flowable-ui/';

        this.client = axios.create({
            baseURL: this.baseURL,
            auth: {
                username: config?.username || process.env.FLOWABLE_USERNAME || 'admin',
                password: config?.password || process.env.FLOWABLE_PASSWORD || 'test'
            },
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }

    /**
     * Deploy DMN and BPMN resources to Flowable
     */
    async deploy(resources: FlowableResource[], deploymentName: string): Promise<FlowableDeployment> {
        const formData = new FormData();

        // Add deployment name
        formData.append('deploymentName', deploymentName);
        formData.append('deploymentCategory', 'rule-builder');

        // Add resources
        resources.forEach(resource => {
            const buffer = Buffer.from(resource.content, 'utf-8');
            formData.append('files', buffer, {
                filename: resource.name,
                contentType: resource.type === 'dmn' ? 'text/xml' : 'text/xml'
            });
        });

        try {
            const response = await this.client.post('process-api/repository/deployments', formData, {
                headers: {
                    ...formData.getHeaders()
                }
            });

            return {
                id: response.data.id,
                name: response.data.name,
                category: response.data.category,
                tenantId: response.data.tenantId,
                deploymentTime: new Date(response.data.deploymentTime),
                resources: resources
            };
        } catch (error) {
            console.error('Deployment failed:', error);
            throw new Error(`Failed to deploy resources: ${error.message}`);
        }
    }

    /**
     * Execute a DMN decision table
     */
    async executeDecision(decisionKey: string, variables: Record<string, any>): Promise<FlowableDecisionExecution> {
        try {
            const response = await this.client.post('dmn-api/dmn-repository/decision-tables/execute', {
                decisionKey,
                variables
            });

            return {
                id: response.data.id,
                definitionId: response.data.decisionDefinitionId,
                definitionKey: decisionKey,
                variables,
                result: response.data.result,
                executionTime: new Date()
            };
        } catch (error) {
            console.error('Decision execution failed:', error);
            throw new Error(`Failed to execute decision: ${error.message}`);
        }
    }

    /**
     * Start a process instance with variables
     */
    async startProcess(processKey: string, variables: Record<string, any>): Promise<any> {
        try {
            const response = await this.client.post('process-api/runtime/process-instances', {
                processDefinitionKey: processKey,
                variables: Object.entries(variables).map(([name, value]) => ({
                    name,
                    value,
                    type: this.getVariableType(value)
                }))
            });

            return response.data;
        } catch (error) {
            console.error('Process start failed:', error);
            throw new Error(`Failed to start process: ${error.message}`);
        }
    }

    /**
     * Get deployment info
     */
    async getDeployment(deploymentId: string): Promise<any> {
        try {
            const response = await this.client.get(`process-api/repository/deployments/${deploymentId}`);
            return response.data;
        } catch (error) {
            console.error('Failed to get deployment:', error);
            throw new Error(`Failed to get deployment: ${error.message}`);
        }
    }

    /**
     * List deployments
     */
    async listDeployments(params?: {
        category?: string;
        tenantId?: string;
        sort?: string;
        order?: 'asc' | 'desc';
        start?: number;
        size?: number;
    }): Promise<any[]> {
        try {
            const response = await this.client.get('process-api/repository/deployments', { params });
            return response.data.data || [];
        } catch (error) {
            console.error('Failed to list deployments:', error);
            throw new Error(`Failed to list deployments: ${error.message}`);
        }
    }

    /**
     * Delete deployment
     */
    async deleteDeployment(deploymentId: string, cascade: boolean = false): Promise<void> {
        try {
            await this.client.delete(`process-api/repository/deployments/${deploymentId}`, {
                params: { cascade }
            });
        } catch (error) {
            console.error('Failed to delete deployment:', error);
            throw new Error(`Failed to delete deployment: ${error.message}`);
        }
    }

    /**
     * Get decision table definition
     */
    async getDecisionTable(decisionTableId: string): Promise<any> {
        try {
            const response = await this.client.get(`dmn-api/dmn-repository/decision-tables/${decisionTableId}`);
            return response.data;
        } catch (error) {
            console.error('Failed to get decision table:', error);
            throw new Error(`Failed to get decision table: ${error.message}`);
        }
    }

    /**
     * Helper to determine variable type for Flowable
     */
    private getVariableType(value: any): string {
        if (typeof value === 'string') return 'string';
        if (typeof value === 'number') return value % 1 === 0 ? 'integer' : 'double';
        if (typeof value === 'boolean') return 'boolean';
        if (value instanceof Date) return 'date';
        if (Array.isArray(value)) return 'json';
        if (typeof value === 'object') return 'json';
        return 'string';
    }
}
