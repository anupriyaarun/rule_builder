'use client';

import { useState } from 'react';
import {
  Upload,
  Play,
  FileJson,
  AlertCircle,
  CheckCircle,
  XCircle,
} from 'lucide-react';

export default function ValidationsPage() {
  const [bomFile, setBomFile] = useState<File | null>(null);
  const [bomContent, setBomContent] = useState<any>(null);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [isValidating, setIsValidating] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/json') {
      setBomFile(file);
      const content = await file.text();
      const json = JSON.parse(content);
      setBomContent(json);
      setValidationResult(null);
    } else {
      alert('Please upload a valid JSON file');
    }
  };

  const validateBOM = async () => {
    if (!bomContent) {
      alert('Please upload a BOM file first');
      return;
    }

    setIsValidating(true);
    try {
      const response = await fetch('/api/validations/validate-bom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bomContent),
      });

      const result = await response.json();

      // Simulate validation results for demo
      const mockResult = {
        valid: false,
        errors: [
          {
            code: 'MANDATORY_MISSING',
            message:
              'VPDC Network Selection with firewall is mandatory for new orders',
            field: 'network.vpdc',
            severity: 'critical',
          },
          {
            code: 'DEPENDENCY_VIOLATION',
            message: 'Windows OS requires Antivirus to be selected',
            field: 'security.antivirus',
            severity: 'error',
          },
        ],
        warnings: [
          {
            code: 'MIN_STORAGE',
            message: 'Storage should be at least 50GB',
            field: 'storage.size',
            suggestion: 'Consider increasing storage to 50GB minimum',
          },
        ],
        info: [
          {
            code: 'RATIO_CHECK',
            message: 'vCPU:vRAM ratio is 1:4, recommended is 1:8',
            field: 'compute.ratio',
          },
        ],
        summary: {
          totalErrors: 2,
          totalWarnings: 1,
          totalInfo: 1,
          categories: {
            compute: { errors: 0, warnings: 0, info: 1 },
            network: { errors: 1, warnings: 0, info: 0 },
            storage: { errors: 0, warnings: 1, info: 0 },
            security: { errors: 1, warnings: 0, info: 0 },
          },
          recommendations: [
            'Add VPDC Network with firewall configuration',
            'Add Antivirus product for Windows instances',
            'Increase storage capacity to meet minimum requirements',
          ],
        },
      };

      setValidationResult(mockResult);
    } catch (error) {
      console.error('Validation failed:', error);
      alert('Validation failed. Please try again.');
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">BOM Validation</h1>
          <p className="text-gray-600 mt-2">
            Upload and validate BOM against configured rules
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Upload BOM
            </h2>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <FileJson className="w-12 h-12 text-gray-400 mx-auto mb-4" />

              <label className="cursor-pointer">
                <span className="mt-2 block text-sm font-medium text-gray-900">
                  Click to upload BOM JSON
                </span>
                <input
                  type="file"
                  className="hidden"
                  accept="application/json"
                  onChange={handleFileUpload}
                />
              </label>

              <p className="mt-1 text-xs text-gray-600">
                JSON files only, max 10MB
              </p>
            </div>

            {bomFile && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <FileJson className="w-8 h-8 text-blue-600 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {bomFile.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {(bomFile.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={validateBOM}
                    disabled={isValidating}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                  >
                    {isValidating ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Validating...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Validate
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {bomContent && (
              <div className="mt-4">
                <h3 className="text-sm font-medium text-gray-900 mb-2">
                  BOM Structure
                </h3>
                <div className="bg-gray-900 rounded-lg p-4 max-h-64 overflow-y-auto">
                  <pre className="text-xs text-green-400">
                    {JSON.stringify(bomContent, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Results Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Validation Results
            </h2>

            {!validationResult ? (
              <div className="text-center py-12">
                <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No validation results yet</p>
                <p className="text-sm text-gray-400 mt-2">
                  Upload a BOM file and click Validate to see results
                </p>
              </div>
            ) : (
              <div>
                {/* Overall Status */}
                <div
                  className={`mb-6 p-4 rounded-lg ${
                    validationResult.valid ? 'bg-green-50' : 'bg-red-50'
                  }`}
                >
                  <div className="flex items-center">
                    {validationResult.valid ? (
                      <>
                        <CheckCircle className="w-6 h-6 text-green-600 mr-3" />
                        <span className="text-green-900 font-semibold">
                          Validation Passed
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-6 h-6 text-red-600 mr-3" />
                        <span className="text-red-900 font-semibold">
                          Validation Failed
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-red-50 rounded-lg p-3">
                    <p className="text-red-600 text-2xl font-bold">
                      {validationResult.summary.totalErrors}
                    </p>
                    <p className="text-red-700 text-sm">Errors</p>
                  </div>
                  <div className="bg-yellow-50 rounded-lg p-3">
                    <p className="text-yellow-600 text-2xl font-bold">
                      {validationResult.summary.totalWarnings}
                    </p>
                    <p className="text-yellow-700 text-sm">Warnings</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-blue-600 text-2xl font-bold">
                      {validationResult.summary.totalInfo}
                    </p>
                    <p className="text-blue-700 text-sm">Info</p>
                  </div>
                </div>

                {/* Errors */}
                {validationResult.errors.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-900 mb-2">
                      Errors
                    </h3>
                    <div className="space-y-2">
                      {validationResult.errors.map(
                        (error: any, index: number) => (
                          <div
                            key={index}
                            className="p-3 bg-red-50 border border-red-200 rounded-lg"
                          >
                            <div className="flex items-start">
                              <XCircle className="w-5 h-5 text-red-600 mr-2 mt-0.5 flex-shrink-0" />
                              <div className="flex-1">
                                <p className="text-sm text-red-900">
                                  {error.message}
                                </p>
                                <p className="text-xs text-red-600 mt-1">
                                  Field: {error.field}
                                </p>
                              </div>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* Warnings */}
                {validationResult.warnings.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-900 mb-2">
                      Warnings
                    </h3>
                    <div className="space-y-2">
                      {validationResult.warnings.map(
                        (warning: any, index: number) => (
                          <div
                            key={index}
                            className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
                          >
                            <div className="flex items-start">
                              <AlertCircle className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                              <div className="flex-1">
                                <p className="text-sm text-yellow-900">
                                  {warning.message}
                                </p>
                                {warning.suggestion && (
                                  <p className="text-xs text-yellow-700 mt-1">
                                    Suggestion: {warning.suggestion}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* Recommendations */}
                {validationResult.summary.recommendations.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 mb-2">
                      Recommendations
                    </h3>
                    <ul className="space-y-1">
                      {validationResult.summary.recommendations.map(
                        (rec: string, index: number) => (
                          <li key={index} className="flex items-start">
                            <span className="text-blue-600 mr-2">•</span>
                            <span className="text-sm text-gray-700">{rec}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

