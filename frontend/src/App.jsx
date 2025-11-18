import React, { useState } from 'react';
import ScriptForm from './components/ScriptForm';
import ScriptEditor from './components/ScriptEditor';
import HookGenerator from './components/HookGenerator';
import TeleprompterView from './components/TeleprompterView';
import AnalyticsPanel from './components/AnalyticsPanel';
import { useScriptGenerator } from './hooks/useScriptGenerator';
import { FileText, Zap, Monitor, BarChart3 } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('generate');
  const {
    loading,
    error,
    script,
    hooks,
    generateScript,
    generateHooks,
    exportTeleprompter,
    clearError,
    setScript,
  } = useScriptGenerator();

  const tabs = [
    { id: 'generate', label: 'Generate Script', icon: FileText },
    { id: 'hooks', label: 'Hook Optimizer', icon: Zap },
    { id: 'teleprompter', label: 'Teleprompter', icon: Monitor },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Video Script Generator
              </h1>
              <p className="text-sm text-gray-500">
                AI-powered scripts optimized for retention
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm
                    ${activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex justify-between items-center">
            <p className="text-red-700">{error}</p>
            <button
              onClick={clearError}
              className="text-red-500 hover:text-red-700"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'generate' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <ScriptForm onGenerate={generateScript} loading={loading} />
            <ScriptEditor script={script} onUpdate={setScript} />
          </div>
        )}

        {activeTab === 'hooks' && (
          <HookGenerator
            onGenerate={generateHooks}
            hooks={hooks}
            loading={loading}
          />
        )}

        {activeTab === 'teleprompter' && (
          <TeleprompterView
            script={script}
            onExport={exportTeleprompter}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsPanel script={script} />
        )}
      </main>
    </div>
  );
}

export default App;
