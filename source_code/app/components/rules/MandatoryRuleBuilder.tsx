// app/components/MandatoryRuleBuilder.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '../../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Switch } from '../../components/ui/switch';
import { Input } from '../../components/ui/input';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../../components/ui/tabs';
import { Alert, AlertDescription } from '../../components/ui/alert';
import {
  Plus,
  Trash2,
  Upload,
  Download,
  AlertCircle,
  Code,
  FileText,
  Settings,
} from 'lucide-react';
import { DMNGenerator, type DMNRule } from '../../../lib/dmnGenerator';
import { BPMNGenerator } from '../../../lib/bpmnGenerator';
import { FileStorage } from '../../lib/fileStorage';

interface Category {
  categoryId: string;
  categoryName: string;
  pseudoId: string;
}

interface Subcategory {
  subCategoryId: string;
  subCategoryName: string;
  childCategories?: Array<{
    childCategoryId: string;
    childCategoryName: string;
  }>;
}

interface Product {
  planId: string;
  planName: string;
  description?: string;
}

export default function MandatoryRuleBuilder() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [rules, setRules] = useState<DMNRule[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [deploymentStatus, setDeploymentStatus] = useState<{
    success: boolean;
    message: string;
    deploymentId?: string;
  } | null>(null);
  const [generatedDMN, setGeneratedDMN] = useState('');
  const [generatedBPMN, setGeneratedBPMN] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderType, setOrderType] = useState('new');
  const [minQuantity, setMinQuantity] = useState(1);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/products/categories');
      const data = await response.json();
      if (data.status === 'success') {
        setCategories(data.categories || []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchSubcategories = async (categoryId: string) => {
    try {
      const response = await fetch(`/api/products/subcategories/${categoryId}`);
      const data = await response.json();
      if (data.status === 'success') {
        const subCats = data.categoryDetails?.SubCategories || [];
        setSubcategories(subCats);
      }
    } catch (error) {
      console.error('Error fetching subcategories:', error);
    }
  };

  const fetchProducts = async (subcategoryId: string) => {
    try {
      const response = await fetch(`/api/products/details/${subcategoryId}`);
      const data = await response.json();
      if (data.status === 'success') {
        setProducts(data.plans || []);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setSelectedSubcategory('');
    setSelectedProduct('');
    setSubcategories([]);
    setProducts([]);

    if (categoryId) {
      fetchSubcategories(categoryId);
    }
  };

  const handleSubcategoryChange = (subcategoryId: string) => {
    setSelectedSubcategory(subcategoryId);
    setSelectedProduct('');
    setProducts([]);

    if (subcategoryId) {
      fetchProducts(subcategoryId);
    }
  };

  const addRule = () => {
    if (!selectedCategory) return;

    const category = categories.find((c) => c.categoryId === selectedCategory);
    const subcategory = subcategories.find(
      (s) => s.subCategoryId === selectedSubcategory
    );
    const product = products.find((p) => p.planId === selectedProduct);

    const newRule: DMNRule = {
      id: Date.now().toString(),
      category: category?.categoryName || selectedCategory,
      categoryId: selectedCategory,
      subcategory: subcategory?.subCategoryName || '',
      subcategoryId: selectedSubcategory || '',
      product: product?.planName || '',
      productId: selectedProduct || '',
      orderType: orderType,
      minQuantity: minQuantity,
      enabled: true,
      condition: buildCondition(category, subcategory),
    };

    setRules([...rules, newRule]);

    // Reset selections
    setSelectedCategory('');
    setSelectedSubcategory('');
    setSelectedProduct('');
    setMinQuantity(1);
  };

  const buildCondition = (category?: Category, subcategory?: Subcategory) => {
    let condition = '';

    if (category?.categoryName?.toLowerCase().includes('network')) {
      condition = 'hasNetworkItem';
    } else if (category?.categoryName?.toLowerCase().includes('compute')) {
      condition = 'hasCompute';
    } else if (category?.categoryName?.toLowerCase().includes('storage')) {
      condition = 'hasStorage';
    } else if (category?.categoryName?.toLowerCase().includes('paas')) {
      condition = 'hasComputePaaS';
    } else {
      condition = `has${category?.categoryName?.replace(/\s+/g, '')}`;
    }

    if (subcategory?.subCategoryName?.toLowerCase().includes('firewall')) {
      condition = 'hasNetworkItem';
    } else if (
      subcategory?.subCategoryName?.toLowerCase().includes('internet')
    ) {
      condition = 'hasCloudInternet';
    }

    return condition;
  };

  const removeRule = (ruleId: string) => {
    setRules(rules.filter((r) => r.id !== ruleId));
  };

  const toggleRule = (ruleId: string) => {
    setRules(
      rules.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const generateDMN = () => {
    const generator = new DMNGenerator(rules);
    const dmn = generator.generateDMN();
    setGeneratedDMN(dmn);
    return dmn;
  };

  const generateBPMN = () => {
    const generator = new BPMNGenerator();
    const bpmn = generator.generateBPMN();
    setGeneratedBPMN(bpmn);
    return bpmn;
  };

  const deployToFlowable = async () => {
    try {
      setLoading(true);
      setDeploymentStatus(null);

      // Generate DMN and BPMN
      const dmnContent = generateDMN();
      const bpmnContent = generateBPMN();

      // Save files using FileStorage
      const saveResponse = await fetch('/api/flowable/files/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          files: [
            {
              name: `mandatory-items-validation-${Date.now()}.dmn`,
              content: dmnContent,
              type: 'dmn',
            },
            {
              name: `mandatory-items-process-${Date.now()}.bpmn20.xml`,
              content: bpmnContent,
              type: 'bpmn',
            },
          ],
        }),
      });

      if (!saveResponse.ok) {
        throw new Error('Failed to save files');
      }

      const { filePaths } = await saveResponse.json();

      // Deploy to Flowable
      const deployResponse = await fetch('/api/flowable/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deploymentName: `Mandatory Items Validation - ${new Date().toISOString()}`,
          files: filePaths,
        }),
      });

      if (!deployResponse.ok) {
        throw new Error('Failed to deploy to Flowable');
      }

      const deploymentData = await deployResponse.json();
      setDeploymentStatus({
        success: true,
        message: 'Successfully deployed to Flowable',
        deploymentId: deploymentData.id,
      });

      // Save rule configuration to database
      await saveRuleConfiguration();
    } catch (error: any) {
      console.error('Deployment error:', error);
      setDeploymentStatus({
        success: false,
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const saveRuleConfiguration = async () => {
    try {
      await fetch('/api/rules/mandatory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rules: rules.filter((r) => r.enabled),
          dmn: generatedDMN,
          bpmn: generatedBPMN,
          createdAt: new Date().toISOString(),
        }),
      });
    } catch (error) {
      console.error('Error saving rule configuration:', error);
    }
  };

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Mandatory Items Rule Builder
          </CardTitle>
          <CardDescription>
            Define mandatory product requirements for BOM validation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="builder" className="w-full">
            <TabsList>
              <TabsTrigger value="builder">Rule Builder</TabsTrigger>
              <TabsTrigger value="preview">DMN Preview</TabsTrigger>
              <TabsTrigger value="bpmn">BPMN Preview</TabsTrigger>
            </TabsList>

            <TabsContent value="builder" className="space-y-6">
              {/* Rule Creation Form */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Add Mandatory Rule</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="orderType">Order Type</Label>
                      <Select value={orderType} onValueChange={setOrderType}>
                        <SelectTrigger id="orderType">
                          <SelectValue placeholder="Select order type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">New Order</SelectItem>
                          <SelectItem value="upgrade">Upgrade</SelectItem>
                          <SelectItem value="renewal">Renewal</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select
                        value={selectedCategory}
                        onValueChange={handleCategoryChange}
                      >
                        <SelectTrigger id="category">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem
                              key={cat.categoryId}
                              value={cat.categoryId}
                            >
                              {cat.categoryName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="subcategory">
                        Subcategory (Optional)
                      </Label>
                      <Select
                        value={selectedSubcategory}
                        onValueChange={handleSubcategoryChange}
                        disabled={!selectedCategory}
                      >
                        <SelectTrigger id="subcategory">
                          <SelectValue placeholder="Select subcategory" />
                        </SelectTrigger>
                        <SelectContent>
                          {subcategories.map((sub) => (
                            <SelectItem
                              key={sub.subCategoryId}
                              value={sub.subCategoryId}
                            >
                              {sub.subCategoryName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="product">Product (Optional)</Label>
                      <Select
                        value={selectedProduct}
                        onValueChange={setSelectedProduct}
                        disabled={!selectedSubcategory}
                      >
                        <SelectTrigger id="product">
                          <SelectValue placeholder="Select product" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((prod) => (
                            <SelectItem key={prod.planId} value={prod.planId}>
                              {prod.planName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="minQuantity">Minimum Quantity</Label>
                      <Input
                        id="minQuantity"
                        type="number"
                        value={minQuantity}
                        onChange={(e) =>
                          setMinQuantity(parseInt(e.target.value) || 1)
                        }
                        min="1"
                      />
                    </div>
                  </div>

                  <Button
                    onClick={addRule}
                    disabled={!selectedCategory}
                    className="w-full"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Rule
                  </Button>
                </CardContent>
              </Card>

              {/* Rules Table */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Configured Rules</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b">
                        <tr>
                          <th className="text-left p-2">Category</th>
                          <th className="text-left p-2">Subcategory</th>
                          <th className="text-left p-2">Product</th>
                          <th className="text-left p-2">Order Type</th>
                          <th className="text-left p-2">Min Qty</th>
                          <th className="text-left p-2">Status</th>
                          <th className="text-left p-2">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {rules.map((rule) => (
                          <tr key={rule.id}>
                            <td className="p-2">{rule.category}</td>
                            <td className="p-2">{rule.subcategory || '-'}</td>
                            <td className="p-2">{rule.product || '-'}</td>
                            <td className="p-2">
                              <Badge variant="outline">{rule.orderType}</Badge>
                            </td>
                            <td className="p-2">{rule.minQuantity}</td>
                            <td className="p-2">
                              <Switch
                                checked={rule.enabled}
                                onCheckedChange={() => toggleRule(rule.id)}
                              />
                            </td>
                            <td className="p-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => removeRule(rule.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                        {rules.length === 0 && (
                          <tr>
                            <td
                              colSpan={7}
                              className="text-center p-8 text-gray-500"
                            >
                              No rules configured. Add rules using the form
                              above.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => generateDMN()}
                  disabled={rules.length === 0}
                >
                  <Code className="w-4 h-4 mr-2" />
                  Generate DMN
                </Button>

                <Button
                  variant="outline"
                  onClick={() => generateBPMN()}
                  disabled={rules.length === 0}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Generate BPMN
                </Button>

                <Button
                  onClick={deployToFlowable}
                  disabled={rules.length === 0 || loading}
                >
                  {loading ? (
                    <>Loading...</>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Deploy to Flowable
                    </>
                  )}
                </Button>
              </div>

              {deploymentStatus && (
                <Alert
                  className={
                    deploymentStatus.success
                      ? 'border-green-500'
                      : 'border-red-500'
                  }
                >
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {deploymentStatus.message}
                    {deploymentStatus.deploymentId && (
                      <span className="block mt-1 text-sm">
                        Deployment ID: {deploymentStatus.deploymentId}
                      </span>
                    )}
                  </AlertDescription>
                </Alert>
              )}
            </TabsContent>

            <TabsContent value="preview" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Generated DMN</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    downloadFile(generatedDMN, 'mandatory-items-validation.dmn')
                  }
                  disabled={!generatedDMN}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download DMN
                </Button>
              </div>
              <div className="h-[500px] w-full border rounded-lg p-4 overflow-auto bg-gray-900">
                <pre className="text-xs text-gray-100">
                  <code>
                    {generatedDMN ||
                      'No DMN generated yet. Configure rules and click "Generate DMN".'}
                  </code>
                </pre>
              </div>
            </TabsContent>

            <TabsContent value="bpmn" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Generated BPMN</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    downloadFile(generatedBPMN, 'mandatory-items-process.bpmn')
                  }
                  disabled={!generatedBPMN}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download BPMN
                </Button>
              </div>
              <div className="h-[500px] w-full border rounded-lg p-4 overflow-auto bg-gray-900">
                <pre className="text-xs text-gray-100">
                  <code>
                    {generatedBPMN ||
                      'No BPMN generated yet. Configure rules and click "Generate BPMN".'}
                  </code>
                </pre>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
