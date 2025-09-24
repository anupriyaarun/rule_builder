// apps/rule-builder/app/deployments/page.tsx
'use client';

import { useState, useEffect } from 'react';
import {
  Upload,
  Rocket,
  RefreshCw,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  FileCode,
  Package,
  AlertTriangle,
} from 'lucide-react';

interface Deployment {
  id: string;
  name: string;
  flowableId?: string;
  status: 'pending' | 'deployed' | 'failed' | 'deleted';
  deploymentTime?: Date;
  resources: Array<{
    name: string;
    type: 'dmn' | 'bpmn' | 'form';
  }>;
  error?: string;
}

export default function DeploymentsPage() {
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeployment, setSelectedDeployment] =
    useState<Deployment | null>(null);
  const [isDeploying, setIsDeploying] = useState(false);
  const [showDeployModal, setShowDeployModal] = useState(false);

  useEffect(() => {
    fetchDeployments();
  }, []);

  const fetchDeployments = async () => {
    try {
      const response = await fetch('/api/deployments');
      const data = await response.json();

      // Mock data for demonstration
      const mockDeployments: Deployment[] = [
        {
          id: '1',
          name: 'BOM Validation Rules v1.0',
          flowableId: 'deployment_123',
          status: 'deployed',
          deploymentTime: new Date('2024-01-20T10:30:00'),
          resources: [
            { name: 'mandatory_validation.dmn', type: 'dmn' },
            { name: 'dependency_validation.dmn', type: 'dmn' },
            { name: 'bom_validation_process.bpmn', type: 'bpmn' },
          ],
        },
        {
          id: '2',
          name: 'Updated Rules v1.1',
          status: 'pending',
          resources: [
            { name: 'min_max_validation.dmn', type: 'dmn' },
            { name: 'ratio_validation.dmn', type: 'dmn' },
          ],
        },
        {
          id: '3',
          name: 'Failed Deployment',
          status: 'failed',
          resources: [{ name: 'invalid_rules.dmn', type: 'dmn' }],
          error: 'DMN parsing failed: Invalid FEEL expression',
        },
      ];

      setDeployments(mockDeployments);
    } catch (error) {
      console.error('Error fetching deployments:', error);
    } finally {
      setLoading(false);
    }
  };

  const deployResources = async () => {
    setIsDeploying(true);
    try {
      // Prepare resources for deployment
      const resources = [
        {
          name: 'generated_rules.dmn',
          type: 'dmn',
          content: '<?xml version="1.0" encoding="UTF-8"?>...',
        },
        {
          name: 'validation_process.bpmn',
          type: 'bpmn',
          content: '<?xml version="1.0" encoding="UTF-8"?>...',
        },
      ];

      const response = await fetch('/api/deployments/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deploymentName: `Deployment_${Date.now()}`,
          resources,
        }),
      });

      if (response.ok) {
        await fetchDeployments();
        setShowDeployModal(false);
        alert('Deployment successful!');
      } else {
        throw new Error('Deployment failed');
      }
    } catch (error) {
      console.error('Deployment error:', error);
      alert('Deployment failed. Please try again.');
    } finally {
      setIsDeploying(false);
    }
  };

  const deleteDeployment = async (deploymentId: string) => {
    if (!confirm('Are you sure you want to delete this deployment?')) return;

    try {
      const response = await fetch(`/api/deployments/${deploymentId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchDeployments();
        if (selectedDeployment?.id === deploymentId) {
          setSelectedDeployment(null);
        }
      }
    } catch (error) {
      console.error('Error deleting deployment:', error);
      alert('Failed to delete deployment');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'deployed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'deployed':
        return 'bg-green-100 text-green-700';
      case 'failed':
        return 'bg-red-100 text-red-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading deployments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Deployments</h1>
            <p className="text-gray-600 mt-2">
              Manage rule deployments to Flowable
            </p>
          </div>
          <button
            onClick={() => setShowDeployModal(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Rocket className="w-5 h-5 mr-2" />
            New Deployment
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Deployments List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">
                    All Deployments
                  </h2>
                  <button
                    onClick={fetchDeployments}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                  >
                    <RefreshCw className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="divide-y divide-gray-200">
                {deployments.map((deployment) => (
                  <div
                    key={deployment.id}
                    onClick={() => setSelectedDeployment(deployment)}
                    className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                      selectedDeployment?.id === deployment.id
                        ? 'bg-blue-50'
                        : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <div className="mt-1">
                          {getStatusIcon(deployment.status)}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-sm font-medium text-gray-900">
                            {deployment.name}
                          </h3>
                          <div className="mt-1 flex items-center space-x-4">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(
                                deployment.status
                              )}`}
                            >
                              {deployment.status}
                            </span>
                            {deployment.deploymentTime && (
                              <span className="text-xs text-gray-500">
                                {new Date(
                                  deployment.deploymentTime
                                ).toLocaleString()}
                              </span>
                            )}
                          </div>
                          <div className="mt-2 flex items-center space-x-4">
                            <span className="text-xs text-gray-500">
                              {deployment.resources.length} resource(s)
                            </span>
                            {deployment.flowableId && (
                              <span className="text-xs text-gray-500">
                                ID: {deployment.flowableId}
                              </span>
                            )}
                          </div>
                          {deployment.error && (
                            <div className="mt-2 text-xs text-red-600">
                              Error: {deployment.error}
                            </div>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteDeployment(deployment.id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}

                {deployments.length === 0 && (
                  <div className="p-8 text-center">
                    <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No deployments yet</p>
                    <button
                      onClick={() => setShowDeployModal(true)}
                      className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      <Rocket className="w-5 h-5 mr-2" />
                      Create First Deployment
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Deployment Details */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Deployment Details
                </h2>
              </div>

              {selectedDeployment ? (
                <div className="p-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Name
                      </label>
                      <p className="mt-1 text-sm text-gray-900">
                        {selectedDeployment.name}
                      </p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Status
                      </label>
                      <div className="mt-1">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(
                            selectedDeployment.status
                          )}`}
                        >
                          {selectedDeployment.status}
                        </span>
                      </div>
                    </div>

                    {selectedDeployment.flowableId && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">
                          Flowable ID
                        </label>
                        <p className="mt-1 text-sm text-gray-900 font-mono">
                          {selectedDeployment.flowableId}
                        </p>
                      </div>
                    )}

                    {selectedDeployment.deploymentTime && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">
                          Deployed At
                        </label>
                        <p className="mt-1 text-sm text-gray-900">
                          {new Date(
                            selectedDeployment.deploymentTime
                          ).toLocaleString()}
                        </p>
                      </div>
                    )}

                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Resources
                      </label>
                      <div className="mt-2 space-y-2">
                        {selectedDeployment.resources.map((resource, index) => (
                          <div
                            key={index}
                            className="flex items-center p-2 bg-gray-50 rounded"
                          >
                            <FileCode className="w-4 h-4 text-gray-400 mr-2" />
                            <span className="text-sm text-gray-700 flex-1">
                              {resource.name}
                            </span>
                            <span
                              className={`text-xs px-1.5 py-0.5 rounded ${
                                resource.type === 'dmn'
                                  ? 'bg-blue-100 text-blue-700'
                                  : resource.type === 'bpmn'
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {resource.type.toUpperCase()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {selectedDeployment.error && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">
                          Error Details
                        </label>
                        <div className="mt-1 p-3 bg-red-50 border border-red-200 rounded">
                          <p className="text-sm text-red-700">
                            {selectedDeployment.error}
                          </p>
                        </div>
                      </div>
                    )}

                    {selectedDeployment.status === 'deployed' && (
                      <div className="pt-4 space-y-2">
                        <button className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                          Test Deployment
                        </button>
                        <button className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
                          View in Flowable
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center">
                  <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-sm text-gray-500">
                    Select a deployment to view details
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Deploy Modal */}
      {showDeployModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                New Deployment
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Deployment Name
                  </label>
                  <input
                    type="text"
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="BOM Validation Rules v1.0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Select Resources
                  </label>
                  <div className="mt-2 space-y-2">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" defaultChecked />
                      <span className="text-sm">Generated DMN Rules</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" defaultChecked />
                      <span className="text-sm">
                        Validation Workflow (BPMN)
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex space-x-3">
                <button
                  onClick={deployResources}
                  disabled={isDeploying}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                >
                  {isDeploying ? (
                    <>
                      <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Deploying...
                    </>
                  ) : (
                    'Deploy'
                  )}
                </button>
                <button
                  onClick={() => setShowDeployModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
