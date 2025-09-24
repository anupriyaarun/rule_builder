'use client';

import dynamic from 'next/dynamic';

// Dynamically import the RuleBuilder component to avoid SSR issues
const RuleBuilder = dynamic(() => import('../../components/rules/RuleBuilder'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading rule builder...</p>
      </div>
    </div>
  )
});

export default function RuleBuilderPage() {
  return <RuleBuilder />;
}

 
 
