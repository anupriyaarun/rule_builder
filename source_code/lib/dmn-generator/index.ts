// apps/rule-builder/lib/dmn-generator/index.ts
import {
    Rule,
    RuleSet,
    DMNDecisionTable,
    RuleType,
    ComparisonOperator,
    LogicalOperator,
    RuleCondition,
    RuleGroup
} from '../../lib/types';
import { create } from 'xmlbuilder2';
import { v4 as uuidv4 } from 'uuid';

export class DMNGenerator {
    private namespace = 'https://www.omg.org/spec/DMN/20191111/MODEL/';
    private dmndiNamespace = 'https://www.omg.org/spec/DMN/20191111/DMNDI/';

    /**
     * Generate DMN XML from a RuleSet
     */
    generateDMN(ruleSet: RuleSet): string {
        const decisionTables = this.rulesToDecisionTables(ruleSet.rules);
        return this.buildDMNXML(ruleSet, decisionTables);
    }

    /**
     * Convert Rules to DMN Decision Tables
     */
    private rulesToDecisionTables(rules: Rule[]): DMNDecisionTable[] {
        // Group rules by type for better organization
        const groupedRules = this.groupRulesByType(rules);
        const tables: DMNDecisionTable[] = [];

        for (const [type, typeRules] of Object.entries(groupedRules)) {
            if (typeRules.length > 0) {
                const table = this.createDecisionTable(type as RuleType, typeRules);
                tables.push(table);
            }
        }

        return tables;
    }

    /**
     * Group rules by their type
     */
    private groupRulesByType(rules: Rule[]): Record<RuleType, Rule[]> {
        const grouped: Record<RuleType, Rule[]> = {
            [RuleType.MANDATORY]: [],
            [RuleType.DEPENDENCY]: [],
            [RuleType.MIN_MAX]: [],
            [RuleType.RATIO]: [],
            [RuleType.CONDITIONAL]: [],
            [RuleType.AGGREGATION]: []
        };

        rules.forEach(rule => {
            grouped[rule.type].push(rule);
        });

        return grouped;
    }

    /**
     * Create a DMN Decision Table from rules of the same type
     */
    private createDecisionTable(type: RuleType, rules: Rule[]): DMNDecisionTable {
        const tableId = `decision_${type}_${uuidv4()}`;
        const tableName = this.getTableName(type);

        // Extract unique inputs from all rules
        const inputs = this.extractInputs(rules);

        // Define outputs based on rule type
        const outputs = this.defineOutputs(type);

        // Convert rules to DMN rules
        const dmnRules = this.convertRulesToDMN(rules, inputs, outputs);

        return {
            id: tableId,
            name: tableName,
            hitPolicy: this.getHitPolicy(type),
            inputs,
            outputs,
            rules: dmnRules
        };
    }

    /**
     * Extract unique inputs from rules
     */
    private extractInputs(rules: Rule[]): any[] {
        const inputMap = new Map<string, any>();

        rules.forEach(rule => {
            this.extractInputsFromGroup(rule.conditions, inputMap);
        });

        return Array.from(inputMap.values());
    }

    private extractInputsFromGroup(group: RuleGroup, inputMap: Map<string, any>) {
        group.conditions.forEach(condition => {
            if ('field' in condition) {
                // It's a RuleCondition
                const inputId = `input_${condition.field.replace(/\./g, '_')}`;
                if (!inputMap.has(inputId)) {
                    inputMap.set(inputId, {
                        id: inputId,
                        label: this.formatFieldLabel(condition.field),
                        expression: condition.field,
                        typeRef: condition.dataType
                    });
                }
            } else {
                // It's a nested RuleGroup
                this.extractInputsFromGroup(condition, inputMap);
            }
        });
    }

    /**
     * Define outputs based on rule type
     */
    private defineOutputs(type: RuleType): any[] {
        switch (type) {
            case RuleType.MANDATORY:
                return [
                    { id: 'output_valid', label: 'Is Valid', name: 'isValid', typeRef: 'boolean' },
                    { id: 'output_message', label: 'Message', name: 'message', typeRef: 'string' },
                    { id: 'output_severity', label: 'Severity', name: 'severity', typeRef: 'string' }
                ];

            case RuleType.DEPENDENCY:
                return [
                    { id: 'output_required', label: 'Is Required', name: 'isRequired', typeRef: 'boolean' },
                    { id: 'output_dependency', label: 'Dependency', name: 'dependency', typeRef: 'string' },
                    { id: 'output_message', label: 'Message', name: 'message', typeRef: 'string' }
                ];

            case RuleType.MIN_MAX:
                return [
                    { id: 'output_valid', label: 'Is Valid', name: 'isValid', typeRef: 'boolean' },
                    { id: 'output_min', label: 'Minimum', name: 'minimum', typeRef: 'number' },
                    { id: 'output_max', label: 'Maximum', name: 'maximum', typeRef: 'number' },
                    { id: 'output_message', label: 'Message', name: 'message', typeRef: 'string' }
                ];

            case RuleType.RATIO:
                return [
                    { id: 'output_valid', label: 'Is Valid', name: 'isValid', typeRef: 'boolean' },
                    { id: 'output_ratio', label: 'Expected Ratio', name: 'expectedRatio', typeRef: 'string' },
                    { id: 'output_actual', label: 'Actual Ratio', name: 'actualRatio', typeRef: 'string' },
                    { id: 'output_message', label: 'Message', name: 'message', typeRef: 'string' }
                ];

            case RuleType.CONDITIONAL:
            case RuleType.AGGREGATION:
            default:
                return [
                    { id: 'output_result', label: 'Result', name: 'result', typeRef: 'string' },
                    { id: 'output_value', label: 'Value', name: 'value', typeRef: 'number' },
                    { id: 'output_message', label: 'Message', name: 'message', typeRef: 'string' }
                ];
        }
    }

    /**
     * Convert rules to DMN rules
     */
    private convertRulesToDMN(rules: Rule[], inputs: any[], outputs: any[]): any[] {
        return rules.map((rule, index) => {
            const inputEntries = this.createInputEntries(rule.conditions, inputs);
            const outputEntries = this.createOutputEntries(rule.actions, outputs);

            return {
                id: `rule_${index + 1}`,
                inputEntries,
                outputEntries,
                annotation: rule.description
            };
        });
    }

    /**
     * Create input entries for a DMN rule
     */
    private createInputEntries(group: RuleGroup, inputs: any[]): any[] {
        const entries: any[] = [];

        // Initialize all inputs with "-" (any value)
        inputs.forEach(input => {
            entries.push({
                inputId: input.id,
                text: '-'
            });
        });

        // Update entries based on conditions
        this.updateInputEntries(group, entries, inputs);

        return entries;
    }

    private updateInputEntries(group: RuleGroup, entries: any[], inputs: any[]) {
        group.conditions.forEach(condition => {
            if ('field' in condition) {
                // It's a RuleCondition
                const inputId = `input_${condition.field.replace(/\./g, '_')}`;
                const entry = entries.find(e => e.inputId === inputId);
                if (entry) {
                    entry.text = this.convertConditionToFEEL(condition);
                }
            } else {
                // It's a nested RuleGroup
                this.updateInputEntries(condition, entries, inputs);
            }
        });
    }

    /**
     * Convert a condition to FEEL expression
     */
    private convertConditionToFEEL(condition: RuleCondition): string {
        const { operator, value, dataType } = condition;

        switch (operator) {
            case ComparisonOperator.EQUALS:
                return dataType === 'string' ? `"${value}"` : `${value}`;
            case ComparisonOperator.NOT_EQUALS:
                return `not(${dataType === 'string' ? `"${value}"` : value})`;
            case ComparisonOperator.GREATER_THAN:
                return `> ${value}`;
            case ComparisonOperator.GREATER_THAN_EQUALS:
                return `>= ${value}`;
            case ComparisonOperator.LESS_THAN:
                return `< ${value}`;
            case ComparisonOperator.LESS_THAN_EQUALS:
                return `<= ${value}`;
            case ComparisonOperator.CONTAINS:
                return `contains(?, "${value}")`;
            case ComparisonOperator.NOT_CONTAINS:
                return `not(contains(?, "${value}"))`;
            default:
                return '-';
        }
    }

    /**
     * Create output entries for a DMN rule
     */
    private createOutputEntries(actions: any[], outputs: any[]): any[] {
        const entries: any[] = [];

        outputs.forEach(output => {
            const action = actions.find(a =>
                (a.field && a.field === output.name) ||
                (a.type === 'validation' && output.name === 'isValid') ||
                (output.name === 'message')
            );

            if (action) {
                let text = '';
                if (output.name === 'message') {
                    text = `"${action.message}"`;
                } else if (output.name === 'isValid' || output.name === 'isRequired') {
                    text = action.type === 'validation' ? 'true' : 'false';
                } else if (output.name === 'severity') {
                    text = `"${action.severity}"`;
                } else if (action.value !== undefined) {
                    text = typeof action.value === 'string' ? `"${action.value}"` : `${action.value}`;
                } else if (action.formula) {
                    text = action.formula;
                } else {
                    text = '"-"';
                }

                entries.push({
                    outputId: output.id,
                    text
                });
            } else {
                entries.push({
                    outputId: output.id,
                    text: '"-"'
                });
            }
        });

        return entries;
    }

    /**
     * Build the complete DMN XML
     */
    private buildDMNXML(ruleSet: RuleSet, tables: DMNDecisionTable[]): string {
        const doc = create({ version: '1.0', encoding: 'UTF-8' })
            .ele('definitions', {
                xmlns: this.namespace,
                'xmlns:dmndi': this.dmndiNamespace,
                'xmlns:dc': 'http://www.omg.org/spec/DMN/20180521/DC/',
                'xmlns:di': 'http://www.omg.org/spec/DMN/20180521/DI/',
                id: `definition_${ruleSet.id}`,
                name: ruleSet.name,
                namespace: 'http://www.flowable.org/dmn',
                exporter: 'Rule Builder',
                exporterVersion: ruleSet.version
            });

        // Add decision tables
        tables.forEach(table => {
            const decision = doc.ele('decision', {
                id: table.id,
                name: table.name
            });

            const decisionTable = decision.ele('decisionTable', {
                id: `decisionTable_${table.id}`,
                hitPolicy: table.hitPolicy
            });

            // Add inputs
            table.inputs.forEach(input => {
                const inputEle = decisionTable.ele('input', {
                    label: input.label
                });
                inputEle.ele('inputExpression', {
                    id: `inputExpression_${input.id}`,
                    typeRef: input.typeRef
                }).ele('text').txt(input.expression);
            });

            // Add outputs
            table.outputs.forEach(output => {
                decisionTable.ele('output', {
                    id: `outputExpression_${output.id}`,
                    label: output.label,
                    name: output.name,
                    typeRef: output.typeRef
                });
            });

            // Add rules
            table.rules.forEach(rule => {
                const ruleEle = decisionTable.ele('rule');

                // Add input entries
                rule.inputEntries.forEach(entry => {
                    const inputEntry = ruleEle.ele('inputEntry', {
                        id: `inputEntry_${entry.inputId}_${rule.id}`
                    });
                    inputEntry.ele('text').txt(entry.text);
                });

                // Add output entries
                rule.outputEntries.forEach(entry => {
                    const outputEntry = ruleEle.ele('outputEntry', {
                        id: `outputEntry_${entry.outputId}_${rule.id}`
                    });
                    outputEntry.ele('text').txt(entry.text);
                });

                // Add annotation if present
                if (rule.annotation) {
                    ruleEle.ele('description').txt(rule.annotation);
                }
            });
        });

        // Add DMNDI (diagram information)
        const dmndi = doc.ele('dmndi:DMNDI');
        // Add diagram layout information if needed

        return doc.end({ prettyPrint: true });
    }

    /**
     * Get table name based on rule type
     */
    private getTableName(type: RuleType): string {
        const nameMap: Record<RuleType, string> = {
            [RuleType.MANDATORY]: 'Mandatory Items Validation',
            [RuleType.DEPENDENCY]: 'Dependency Validation',
            [RuleType.MIN_MAX]: 'Min Max Validation',
            [RuleType.RATIO]: 'Ratio Validation',
            [RuleType.CONDITIONAL]: 'Conditional Validation',
            [RuleType.AGGREGATION]: 'Aggregation Validation'
        };
        return nameMap[type];
    }

    /**
     * Get hit policy based on rule type
     */
    private getHitPolicy(type: RuleType): any {
        switch (type) {
            case RuleType.MANDATORY:
            case RuleType.DEPENDENCY:
                return 'COLLECT';
            case RuleType.MIN_MAX:
            case RuleType.RATIO:
                return 'FIRST';
            case RuleType.CONDITIONAL:
            case RuleType.AGGREGATION:
            default:
                return 'RULE_ORDER';
        }
    }

    /**
     * Format field label for display
     */
    private formatFieldLabel(field: string): string {
        return field
            .split('.')
            .pop()!
            .replace(/([A-Z])/g, ' $1')
            .replace(/_/g, ' ')
            .trim()
            .replace(/^\w/, c => c.toUpperCase());
    }
}

export default DMNGenerator;
