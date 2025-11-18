import React, { useState } from 'react';
import { Copy, Download, Clock, FileText, Lightbulb } from 'lucide-react';

function ScriptEditor({ script, onUpdate }) {
  const [editMode, setEditMode] = useState(false);
  const [editedScript, setEditedScript] = useState('');

  if (!script) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center text-gray-500">
          <FileText size={48} className="mx-auto mb-4 opacity-50" />
          <p>Generate a script to see it here</p>
        </div>
      </div>
    );
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(script.full_script);
  };

  const downloadScript = () => {
    const blob = new Blob([script.full_script], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${script.title.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold">{script.title}</h2>
          <div className="flex gap-2">
            <button
              onClick={copyToClipboard}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
              title="Copy to clipboard"
            >
              <Copy size={18} />
            </button>
            <button
              onClick={downloadScript}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
              title="Download script"
            >
              <Download size={18} />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <Clock size={14} />
            {formatDuration(script.estimated_duration_seconds)}
          </span>
          <span>{script.total_word_count} words</span>
        </div>
      </div>

      {/* Script Content */}
      <div className="p-4 max-h-[500px] overflow-y-auto">
        {script.sections.map((section, index) => (
          <div key={index} className={`mb-4 p-3 rounded-lg ${getSectionStyle(section.name)}`}>
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-medium text-sm uppercase tracking-wide">
                {section.name}
              </h3>
              <span className="text-xs text-gray-500">
                {formatDuration(section.duration_seconds)} | {section.word_count} words
              </span>
            </div>
            <p className="text-gray-700 whitespace-pre-wrap">{section.content}</p>
            {section.pacing_notes && (
              <p className="mt-2 text-xs text-gray-500 italic">
                Note: {section.pacing_notes}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Platform Tips */}
      {script.platform_tips && script.platform_tips.length > 0 && (
        <div className="p-4 border-t bg-gray-50">
          <h3 className="font-medium text-sm mb-2 flex items-center gap-2">
            <Lightbulb size={16} className="text-yellow-500" />
            Platform Tips
          </h3>
          <ul className="text-sm text-gray-600 space-y-1">
            {script.platform_tips.slice(0, 3).map((tip, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-primary-500">•</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Pacing Recommendations */}
      {script.pacing_recommendations && script.pacing_recommendations.length > 0 && (
        <div className="p-4 border-t">
          <h3 className="font-medium text-sm mb-3">Pacing Guide</h3>
          <div className="space-y-2">
            {script.pacing_recommendations.map((rec, index) => (
              <div key={index} className="text-sm">
                <div className="font-medium text-gray-700">{rec.section}</div>
                <ul className="text-xs text-gray-500 ml-4">
                  {rec.tips.slice(0, 2).map((tip, i) => (
                    <li key={i}>• {tip}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function getSectionStyle(sectionName) {
  const name = sectionName.toLowerCase();
  if (name.includes('hook')) return 'bg-yellow-50 border-l-4 border-yellow-400';
  if (name.includes('problem') || name.includes('agitat')) return 'bg-red-50 border-l-4 border-red-400';
  if (name.includes('solution') || name.includes('value')) return 'bg-green-50 border-l-4 border-green-400';
  if (name.includes('cta')) return 'bg-purple-50 border-l-4 border-purple-400';
  return 'bg-gray-50 border-l-4 border-gray-300';
}

export default ScriptEditor;
