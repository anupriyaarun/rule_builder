'use client';

import Link from 'next/link';
import {
  Settings,
  FileCode,
  CheckCircle,
  Workflow,
  ArrowRight,
  Database,
  Shield,
  Zap,
} from 'lucide-react';

export default function HomePage() {
  const features = [
    {
      icon: <Settings className="w-8 h-8" />,
      title: 'Dynamic Rule Creation',
      description: 'Create validation rules without hardcoding business logic',
      link: '/rules/builder',
    },
    {
      icon: <FileCode className="w-8 h-8" />,
      title: 'DMN Generation',
      description: 'Automatically generate DMN decision tables from rules',
      link: '/rules',
    },
    {
      icon: <Workflow className="w-8 h-8" />,
      title: 'Flowable Integration',
      description: 'Deploy and execute rules in Flowable BPM engine',
      link: '/deployments',
    },
    {
      icon: <CheckCircle className="w-8 h-8" />,
      title: 'BOM Validation',
      description: 'Validate BOM structure against dynamic rules',
      link: '/validations',
    },
  ];

  const capabilities = [
    'Mandatory item validation for new orders',
    'Dependency checking (e.g., Windows → Antivirus)',
    'Min/Max value constraints',
    'Ratio validations (vCPU:vRAM)',
    'Product catalog integration',
    'Real-time validation feedback',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Shield className="w-8 h-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Rule Builder</h1>
            </div>
            <nav className="flex space-x-8">
              <Link
                href="/rules"
                className="text-gray-700 hover:text-blue-600 transition-colors"
              >
                Rules
              </Link>
              <Link
                href="/deployments"
                className="text-gray-700 hover:text-blue-600 transition-colors"
              >
                Deployments
              </Link>
              <Link
                href="/validations"
                className="text-gray-700 hover:text-blue-600 transition-colors"
              >
                Validations
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Dynamic Business Rule Engine
            </h2>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Create, manage, and deploy validation rules dynamically without
              hardcoding business logic. Seamlessly integrate with Flowable for
              BOM validation.
            </p>
            <div className="flex justify-center space-x-4">
              <Link
                href="/rules/builder"
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
              >
                Start Building Rules
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <Link
                href="/validations"
                className="inline-flex items-center px-6 py-3 bg-white text-gray-700 font-semibold rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
              >
                Test Validation
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Core Features
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Link
                key={index}
                href={feature.link}
                className="group p-6 bg-gray-50 rounded-lg hover:bg-blue-50 transition-colors"
              >
                <div className="text-blue-600 mb-4 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h4>
                <p className="text-gray-600">{feature.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
              Validation Capabilities
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {capabilities.map((capability, index) => (
                <div key={index} className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{capability}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Technology Stack
          </h3>
          <div className="flex justify-center space-x-12">
            <div className="text-center">
              <Database className="w-12 h-12 text-gray-600 mx-auto mb-2" />
              <span className="text-sm text-gray-600">MongoDB</span>
            </div>
            <div className="text-center">
              <Workflow className="w-12 h-12 text-gray-600 mx-auto mb-2" />
              <span className="text-sm text-gray-600">Flowable</span>
            </div>
            <div className="text-center">
              <FileCode className="w-12 h-12 text-gray-600 mx-auto mb-2" />
              <span className="text-sm text-gray-600">DMN</span>
            </div>
            <div className="text-center">
              <Zap className="w-12 h-12 text-gray-600 mx-auto mb-2" />
              <span className="text-sm text-gray-600">Next.js</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
