
// lib/dmnGenerator.ts
export interface DMNRule {
    id: string;
    category: string;
    categoryId: string;
    subcategory?: string;
    subcategoryId?: string;
    product?: string;
    productId?: string;
    orderType: string;
    minQuantity: number;
    enabled: boolean;
    condition: string;
}

export class DMNGenerator {
    private rules: DMNRule[];

    constructor(rules: DMNRule[]) {
        this.rules = rules;
    }

    generateDMN(): string {
        const enabledRules = this.rules.filter(r => r.enabled);
        const uniqueConditions = [...new Set(enabledRules.map(r => r.condition))];

        return `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/" 
  xmlns:dmndi="https://www.omg.org/spec/DMN/20191111/DMNDI/" 
  xmlns:dc="http://www.omg.org/spec/DMN/20180521/DC/" 
  xmlns:di="http://www.omg.org/spec/DMN/20180521/DI/"
  id="definition_${Date.now()}" 
  name="Mandatory Items Validation" 
  namespace="http://www.flowable.org/dmn"
  exporter="Dynamic Rule Builder"
  exporterVersion="1.0.0">
  
  <decision id="mandatoryItemsValidation" name="Mandatory Items Validation">
    <decisionTable id="decisionTable_${Date.now()}" hitPolicy="COLLECT">
      ${this.generateInputs(uniqueConditions)}
      ${this.generateOutputs()}
      ${this.generateDecisionRules(enabledRules, uniqueConditions)}
    </decisionTable>
  </decision>
</definitions>`;
    }

    private generateInputs(conditions: string[]): string {
        const inputs = [`<input label="Order Type">
        <inputExpression id="input_orderType" typeRef="string">
          <text>orderType</text>
        </inputExpression>
      </input>`];

        conditions.forEach(condition => {
            inputs.push(`<input label="${this.formatLabel(condition)}">
        <inputExpression id="input_${condition}" typeRef="boolean">
          <text>${condition}</text>
        </inputExpression>
      </input>`);
        });

        return inputs.join('\n      ');
    }

    private generateOutputs(): string {
        return `<output id="output_isValid" label="Is Valid" name="isValid" typeRef="boolean"></output>
      <output id="output_result" label="Result" name="result" typeRef="string"></output>`;
    }

    private generateDecisionRules(rules: DMNRule[], conditions: string[]): string {
        const decisionRules: string[] = [];

        // Generate failure rules for each condition
        conditions.forEach(condition => {
            const rulesForCondition = rules.filter(r => r.condition === condition);
            const categoryName = rulesForCondition[0]?.category || condition;

            decisionRules.push(this.createFailureRule(condition, conditions, categoryName));
        });

        // Generate success rule
        decisionRules.push(this.createSuccessRule(conditions));

        // Generate pass-through rule for non-new orders
        decisionRules.push(this.createPassThroughRule(conditions));

        return decisionRules.join('\n      ');
    }

    private createFailureRule(condition: string, allConditions: string[], categoryName: string): string {
        const inputEntries = [`<inputEntry id="entry_orderType_${condition}">
          <text><![CDATA[== "new"]]></text>
        </inputEntry>`];

        allConditions.forEach(c => {
            if (c === condition) {
                inputEntries.push(`<inputEntry id="entry_${c}_false">
          <text><![CDATA[== false]]></text>
        </inputEntry>`);
            } else {
                inputEntries.push(`<inputEntry id="entry_${c}_any">
          <text>-</text>
        </inputEntry>`);
            }
        });

        return `<rule>
        ${inputEntries.join('\n        ')}
        <outputEntry id="output_invalid_${condition}">
          <text>false</text>
        </outputEntry>
        <outputEntry id="output_message_${condition}">
          <text>"${categoryName} is mandatory for new orders"</text>
        </outputEntry>
      </rule>`;
    }

    private createSuccessRule(conditions: string[]): string {
        const inputEntries = [`<inputEntry id="entry_orderType_success">
          <text><![CDATA[== "new"]]></text>
        </inputEntry>`];

        conditions.forEach(c => {
            inputEntries.push(`<inputEntry id="entry_${c}_true">
          <text><![CDATA[== true]]></text>
        </inputEntry>`);
        });

        return `<rule>
        ${inputEntries.join('\n        ')}
        <outputEntry id="output_valid_success">
          <text>true</text>
        </outputEntry>
        <outputEntry id="output_message_success">
          <text>"All mandatory items are present."</text>
        </outputEntry>
      </rule>`;
    }

    private createPassThroughRule(conditions: string[]): string {
        const inputEntries = [`<inputEntry id="entry_orderType_pass">
          <text><![CDATA[!= "new"]]></text>
        </inputEntry>`];

        conditions.forEach(() => {
            inputEntries.push(`<inputEntry id="entry_any_${Date.now()}_${Math.random()}">
          <text>-</text>
        </inputEntry>`);
        });

        return `<rule>
        ${inputEntries.join('\n        ')}
        <outputEntry id="output_valid_pass">
          <text>true</text>
        </outputEntry>
        <outputEntry id="output_result_pass">
          <text>""</text>
        </outputEntry>
      </rule>`;
    }

    private formatLabel(condition: string): string {
        return condition
            .replace(/^has/, 'Has ')
            .replace(/([A-Z])/g, ' $1')
            .trim();
    }
}
