// apps/rule-builder/lib/bpmn-generator/index.ts
import { create } from 'xmlbuilder2';
import { v4 as uuidv4 } from 'uuid';

export class BPMNGenerator {
    private namespace = 'http://www.omg.org/spec/BPMN/20100524/MODEL';
    private flowableNamespace = 'http://flowable.org/bpmn';

    /**
     * Generate BOM validation workflow
     */
    generateValidationWorkflow(dmnKeys: string[]): string {
        const processId = `bomValidationProcess_${uuidv4()}`;
        const processName = 'BOM Validation Process';

        const doc = create({ version: '1.0', encoding: 'UTF-8' })
            .ele('definitions', {
                xmlns: this.namespace,
                'xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
                'xmlns:xsd': 'http://www.w3.org/2001/XMLSchema',
                'xmlns:flowable': this.flowableNamespace,
                'xmlns:bpmndi': 'http://www.omg.org/spec/BPMN/20100524/DI',
                'xmlns:omgdc': 'http://www.omg.org/spec/DD/20100524/DC',
                'xmlns:omgdi': 'http://www.omg.org/spec/DD/20100524/DI',
                typeLanguage: 'http://www.w3.org/2001/XMLSchema',
                expressionLanguage: 'http://www.w3.org/1999/XPath',
                targetNamespace: 'http://flowable.org/test'
            });

        // Add process
        const process = doc.ele('process', {
            id: processId,
            name: processName,
            isExecutable: 'true'
        });

        // Start event
        process.ele('startEvent', { id: 'startEvent1' });

        // Extract BOM Summary Script Task
        const extractTask = process.ele('scriptTask', {
            id: 'extractSummary',
            name: 'Extract BOM Summary',
            scriptFormat: 'groovy',
            'flowable:autoStoreVariables': 'false'
        });
        extractTask.ele('script').txt(this.getExtractionScript());

        // Parallel gateway for multiple validations
        process.ele('parallelGateway', { id: 'fork' });

        // Add DMN decision tasks
        dmnKeys.forEach((dmnKey, index) => {
            process.ele('serviceTask', {
                id: `dmn_${dmnKey}_${index}`,
                name: `Execute ${dmnKey}`,
                'flowable:type': 'dmn'
            }).ele('extensionElements')
                .ele('flowable:field', { name: 'decisionTableReferenceKey' })
                .ele('flowable:string').txt(dmnKey);
        });

        // Join gateway
        process.ele('parallelGateway', { id: 'join' });

        // Consolidate results
        const consolidateTask = process.ele('scriptTask', {
            id: 'consolidateResults',
            name: 'Consolidate Results',
            scriptFormat: 'groovy',
            'flowable:autoStoreVariables': 'false'
        });
        consolidateTask.ele('script').txt(this.getConsolidationScript());

        // End event
        process.ele('endEvent', { id: 'endEvent1' });

        // Add sequence flows
        process.ele('sequenceFlow', { id: 'flow1', sourceRef: 'startEvent1', targetRef: 'extractSummary' });
        process.ele('sequenceFlow', { id: 'flow2', sourceRef: 'extractSummary', targetRef: 'fork' });

        // Flows from fork to DMN tasks
        dmnKeys.forEach((dmnKey, index) => {
            process.ele('sequenceFlow', {
                id: `flow_to_dmn_${index}`,
                sourceRef: 'fork',
                targetRef: `dmn_${dmnKey}_${index}`
            });
            process.ele('sequenceFlow', {
                id: `flow_from_dmn_${index}`,
                sourceRef: `dmn_${dmnKey}_${index}`,
                targetRef: 'join'
            });
        });

        process.ele('sequenceFlow', { id: 'flow_consolidate', sourceRef: 'join', targetRef: 'consolidateResults' });
        process.ele('sequenceFlow', { id: 'flow_end', sourceRef: 'consolidateResults', targetRef: 'endEvent1' });

        return doc.end({ prettyPrint: true });
    }

    private getExtractionScript(): string {
        return `
def bom = execution.getVariable("bomDetails") ?: [:]
def computeMap = [:]
def hasCompute = false
def hasNetwork = false
def hasStorage = false
def hasCloudInternet = false
def windowsVCpuTotal = 0
def antivirusRequired = false

// Extract summary logic here
execution.setVariable("computeMap", computeMap)
execution.setVariable("hasCompute", hasCompute)
execution.setVariable("hasNetwork", hasNetwork)
execution.setVariable("hasStorage", hasStorage)
execution.setVariable("hasCloudInternet", hasCloudInternet)
execution.setVariable("windowsVCpuTotal", windowsVCpuTotal)
execution.setVariable("antivirusRequired", antivirusRequired)
    `.trim();
    }

    private getConsolidationScript(): string {
        return `
def validationResults = []
def overallValid = true
def totalErrors = 0
def totalWarnings = 0

// Collect all DMN results
// Process and consolidate validation results

def finalResult = [
  valid: overallValid,
  errors: totalErrors,
  warnings: totalWarnings,
  details: validationResults
]

execution.setVariable("validationResult", finalResult)
    `.trim();
    }
}
 