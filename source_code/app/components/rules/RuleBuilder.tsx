// Rule Builder Component
import React, { useState, useCallback, useEffect } from 'react';
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Save,
  Download,
  Upload,
  Play,
  Settings,
} from 'lucide-react';

// Types
const RuleType = {
  MANDATORY: 'mandatory',
  DEPENDENCY: 'dependency',
  MIN_MAX: 'min_max',
  RATIO: 'ratio',
  CONDITIONAL: 'conditional',
  AGGREGATION: 'aggregation',
};

const ComparisonOperator = {
  EQUALS: '==',
  NOT_EQUALS: '!=',
  GREATER_THAN: '>',
  GREATER_THAN_EQUALS: '>=',
  LESS_THAN: '<',
  LESS_THAN_EQUALS: '<=',
  CONTAINS: 'contains',
  NOT_CONTAINS: 'not_contains',
};

const LogicalOperator = {
  AND: 'AND',
  OR: 'OR',
  NOT: 'NOT',
};

function RuleBuilder() {
  const [rules, setRules] = useState([]);
  const [selectedRule, setSelectedRule] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  // Fetch products and categories
  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      // Mock data for demonstration
      setProducts([
        {
          productId: 'VPI',
          productName: 'Virtual Private Instance',
          category: 'Compute',
        },
        {
          productId: 'MDS',
          productName: 'Managed Dedicated Server',
          category: 'Compute',
        },
        {
          productId: 'VPDC',
          productName: 'Virtual Private Datacenter',
          category: 'Network',
        },
      ]);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      // Mock data for demonstration
      setCategories([
        { categoryId: '100002', categoryName: 'Network' },
        { categoryId: '100004', categoryName: 'Compute' },
        { categoryId: '100008', categoryName: 'Storage' },
      ]);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const createNewRule = () => {
    const newRule = {
      id: Date.now().toString(),
      name: 'New Rule',
      description: '',
      type: RuleType.MANDATORY,
      category: '',
      priority: 1,
      enabled: true,
      conditions: {
        operator: LogicalOperator.AND,
        conditions: [],
      },
      actions: [],
      metadata: {
        products: [],
        categories: [],
        tags: [],
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setRules([...rules, newRule]);
    setSelectedRule(newRule);
    setIsCreating(false);
  };

  const updateRule = (ruleId, updates) => {
    setRules(
      rules.map((rule) =>
        rule.id === ruleId
          ? { ...rule, ...updates, updatedAt: new Date() }
          : rule
      )
    );
    if (selectedRule?.id === ruleId) {
      setSelectedRule({ ...selectedRule, ...updates, updatedAt: new Date() });
    }
  };

  const deleteRule = (ruleId) => {
    setRules(rules.filter((rule) => rule.id !== ruleId));
    if (selectedRule?.id === ruleId) {
      setSelectedRule(null);
    }
  };

  const addCondition = (rule) => {
    const newCondition = {
      field: '',
      operator: ComparisonOperator.EQUALS,
      value: '',
      dataType: 'string',
      path: '',
    };

    const updatedConditions = {
      ...rule.conditions,
      conditions: [...rule.conditions.conditions, newCondition],
    };

    updateRule(rule.id, { conditions: updatedConditions });
  };

  const updateCondition = (rule, conditionIndex, updates) => {
    const updatedConditions = {
      ...rule.conditions,
      conditions: rule.conditions.conditions.map((cond, idx) =>
        idx === conditionIndex ? { ...cond, ...updates } : cond
      ),
    };

    updateRule(rule.id, { conditions: updatedConditions });
  };

  const removeCondition = (rule, conditionIndex) => {
    const updatedConditions = {
      ...rule.conditions,
      conditions: rule.conditions.conditions.filter(
        (_, idx) => idx !== conditionIndex
      ),
    };

    updateRule(rule.id, { conditions: updatedConditions });
  };

  const addAction = (rule) => {
    const newAction = {
      type: 'validation',
      severity: 'error',
      message: '',
      field: '',
      value: '',
    };

    updateRule(rule.id, { actions: [...rule.actions, newAction] });
  };

  const updateAction = (rule, actionIndex, updates) => {
    const updatedActions = rule.actions.map((action, idx) =>
      idx === actionIndex ? { ...action, ...updates } : action
    );

    updateRule(rule.id, { actions: updatedActions });
  };

  const removeAction = (rule, actionIndex) => {
    const updatedActions = rule.actions.filter((_, idx) => idx !== actionIndex);
    updateRule(rule.id, { actions: updatedActions });
  };

  const exportRules = () => {
    const ruleSet = {
      id: Date.now().toString(),
      name: 'BOM Validation Rules',
      description: 'Dynamic validation rules for BOM',
      version: '1.0.0',
      rules: rules,
      enabled: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const blob = new Blob([JSON.stringify(ruleSet, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rules.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateDMN = async () => {
    if (rules.length === 0) {
      alert('Please create at least one rule before generating DMN');
      return;
    }

    try {
      const response = await fetch('/api/rules/generate-dmn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rules }),
      });

      if (response.ok) {
        const { dmn, filename } = await response.json();
        const blob = new Blob([dmn], { type: 'text/xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error generating DMN:', error);
      alert('Failed to generate DMN');
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar - Rules List */}
      <div className="w-80 bg-white border-r border-gray-200 overflow-y-auto">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Rules</h2>
          <button
            onClick={() => setIsCreating(true)}
            className="mt-4 w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Rule
          </button>
        </div>

        <div className="p-4">
          {rules.map((rule) => (
            <div
              key={rule.id}
              onClick={() => setSelectedRule(rule)}
              className={`mb-2 p-3 rounded-lg cursor-pointer transition-colors ${
                selectedRule?.id === rule.id
                  ? 'bg-blue-50 border-blue-300 border'
                  : 'bg-gray-50 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{rule.name}</h3>
                  <span
                    className={`inline-block px-2 py-1 text-xs rounded-full mt-1 ${
                      rule.type === RuleType.MANDATORY
                        ? 'bg-red-100 text-red-700'
                        : rule.type === RuleType.DEPENDENCY
                        ? 'bg-yellow-100 text-yellow-700'
                        : rule.type === RuleType.MIN_MAX
                        ? 'bg-green-100 text-green-700'
                        : rule.type === RuleType.RATIO
                        ? 'bg-blue-100 text-blue-700'
                        : rule.type === RuleType.CONDITIONAL
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {rule.type}
                  </span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteRule(rule.id);
                  }}
                  className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {rules.length === 0 && !isCreating && (
            <p className="text-gray-500 text-center py-8">
              No rules created yet
            </p>
          )}

          {isCreating && (
            <div className="p-3 bg-blue-50 border border-blue-300 rounded-lg">
              <p className="text-sm text-blue-700 mb-2">Create a new rule?</p>
              <div className="flex gap-2">
                <button
                  onClick={createNewRule}
                  className="flex-1 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                >
                  Create
                </button>
                <button
                  onClick={() => setIsCreating(false)}
                  className="flex-1 px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Export Actions */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={exportRules}
            className="w-full flex items-center justify-center px-4 py-2 mb-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Rules
          </button>
          <button
            onClick={generateDMN}
            className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            <Save className="w-4 h-4 mr-2" />
            Generate DMN
          </button>
        </div>
      </div>

      {/* Main Content - Rule Editor */}
      <div className="flex-1 overflow-y-auto">
        {selectedRule ? (
          <div className="p-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              {/* Rule Header */}
              <div className="p-6 border-b border-gray-200">
                <input
                  type="text"
                  value={selectedRule.name}
                  onChange={(e) =>
                    updateRule(selectedRule.id, { name: e.target.value })
                  }
                  className="text-2xl font-bold text-gray-900 bg-transparent border-none outline-none w-full"
                  placeholder="Rule Name"
                />
                <textarea
                  value={selectedRule.description}
                  onChange={(e) =>
                    updateRule(selectedRule.id, { description: e.target.value })
                  }
                  className="mt-2 w-full text-gray-600 bg-transparent border-none outline-none resize-none"
                  placeholder="Rule Description"
                  rows={2}
                />
              </div>

              {/* Rule Configuration */}
              <div className="p-6 border-b border-gray-200">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Type
                    </label>
                    <select
                      value={selectedRule.type}
                      onChange={(e) =>
                        updateRule(selectedRule.id, { type: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {Object.entries(RuleType).map(([key, value]) => (
                        <option key={key} value={value}>
                          {key}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Priority
                    </label>
                    <input
                      type="number"
                      value={selectedRule.priority}
                      onChange={(e) =>
                        updateRule(selectedRule.id, {
                          priority: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min="1"
                      max="100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Enabled
                    </label>
                    <label className="flex items-center cursor-pointer mt-2">
                      <input
                        type="checkbox"
                        checked={selectedRule.enabled}
                        onChange={(e) =>
                          updateRule(selectedRule.id, {
                            enabled: e.target.checked,
                          })
                        }
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Active</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Conditions Section */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Conditions
                  </h3>
                  <button
                    onClick={() => addCondition(selectedRule)}
                    className="flex items-center px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Condition
                  </button>
                </div>

                <div className="space-y-3">
                  {selectedRule.conditions.conditions.map((condition, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                    >
                      <input
                        type="text"
                        value={condition.field}
                        onChange={(e) =>
                          updateCondition(selectedRule, idx, {
                            field: e.target.value,
                          })
                        }
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                        placeholder="Field (e.g., compute.vCpuCount)"
                      />
                      <select
                        value={condition.operator}
                        onChange={(e) =>
                          updateCondition(selectedRule, idx, {
                            operator: e.target.value,
                          })
                        }
                        className="px-3 py-2 border border-gray-300 rounded-md"
                      >
                        {Object.entries(ComparisonOperator).map(
                          ([key, value]) => (
                            <option key={key} value={value}>
                              {value}
                            </option>
                          )
                        )}
                      </select>
                      <input
                        type="text"
                        value={condition.value}
                        onChange={(e) =>
                          updateCondition(selectedRule, idx, {
                            value: e.target.value,
                          })
                        }
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                        placeholder="Value"
                      />
                      <select
                        value={condition.dataType}
                        onChange={(e) =>
                          updateCondition(selectedRule, idx, {
                            dataType: e.target.value,
                          })
                        }
                        className="px-3 py-2 border border-gray-300 rounded-md"
                      >
                        <option value="string">String</option>
                        <option value="number">Number</option>
                        <option value="boolean">Boolean</option>
                        <option value="array">Array</option>
                      </select>
                      <button
                        onClick={() => removeCondition(selectedRule, idx)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {selectedRule.conditions.conditions.length === 0 && (
                    <p className="text-gray-500 text-center py-4">
                      No conditions defined
                    </p>
                  )}
                </div>
              </div>

              {/* Actions Section */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Actions
                  </h3>
                  <button
                    onClick={() => addAction(selectedRule)}
                    className="flex items-center px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Action
                  </button>
                </div>

                <div className="space-y-3">
                  {selectedRule.actions.map((action, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3 mb-2">
                        <select
                          value={action.type}
                          onChange={(e) =>
                            updateAction(selectedRule, idx, {
                              type: e.target.value,
                            })
                          }
                          className="px-3 py-2 border border-gray-300 rounded-md"
                        >
                          <option value="validation">Validation</option>
                          <option value="calculation">Calculation</option>
                          <option value="requirement">Requirement</option>
                          <option value="alert">Alert</option>
                        </select>
                        <select
                          value={action.severity}
                          onChange={(e) =>
                            updateAction(selectedRule, idx, {
                              severity: e.target.value,
                            })
                          }
                          className="px-3 py-2 border border-gray-300 rounded-md"
                        >
                          <option value="error">Error</option>
                          <option value="warning">Warning</option>
                          <option value="info">Info</option>
                        </select>
                        <button
                          onClick={() => removeAction(selectedRule, idx)}
                          className="ml-auto p-2 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={action.message}
                        onChange={(e) =>
                          updateAction(selectedRule, idx, {
                            message: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        placeholder="Action message"
                      />
                    </div>
                  ))}
                  {selectedRule.actions.length === 0 && (
                    <p className="text-gray-500 text-center py-4">
                      No actions defined
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Settings className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No Rule Selected
              </h3>
              <p className="text-gray-500">
                Select a rule from the sidebar or create a new one to get
                started
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default RuleBuilder;
