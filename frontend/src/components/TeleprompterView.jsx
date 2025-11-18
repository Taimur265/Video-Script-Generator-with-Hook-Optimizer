import React, { useState } from 'react';
import { Monitor, Download, Settings, Play, Pause, RotateCcw } from 'lucide-react';

function TeleprompterView({ script, onExport }) {
  const [settings, setSettings] = useState({
    font_size: 32,
    scroll_speed: 2,
    mirror_mode: false,
    highlight_cues: true,
  });

  const [exportedData, setExportedData] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const handleExport = async () => {
    if (!script) return;

    const data = await onExport(script.full_script, settings);
    setExportedData(data);
  };

  const downloadTeleprompterFile = () => {
    if (!exportedData) return;

    const content = exportedData.formatted_script;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'teleprompter_script.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!script) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
        <Monitor size={48} className="mx-auto mb-4 text-gray-300" />
        <p className="text-gray-500">Generate a script first to use the teleprompter</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={handleExport}
              className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 flex items-center gap-2"
            >
              <Monitor size={18} />
              Prepare Teleprompter
            </button>

            {exportedData && (
              <>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-2 rounded-lg border hover:bg-gray-50"
                >
                  {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                </button>
                <button
                  onClick={() => setIsPlaying(false)}
                  className="p-2 rounded-lg border hover:bg-gray-50"
                >
                  <RotateCcw size={20} />
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 rounded-lg border hover:bg-gray-50"
            >
              <Settings size={20} />
            </button>

            {exportedData && (
              <button
                onClick={downloadTeleprompterFile}
                className="p-2 rounded-lg border hover:bg-gray-50"
              >
                <Download size={20} />
              </button>
            )}
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="mt-4 pt-4 border-t grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Font Size
              </label>
              <input
                type="range"
                min="20"
                max="60"
                value={settings.font_size}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, font_size: parseInt(e.target.value) }))
                }
                className="w-full"
              />
              <span className="text-sm text-gray-500">{settings.font_size}px</span>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Scroll Speed
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={settings.scroll_speed}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, scroll_speed: parseInt(e.target.value) }))
                }
                className="w-full"
              />
              <span className="text-sm text-gray-500">{settings.scroll_speed}x</span>
            </div>

            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.mirror_mode}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, mirror_mode: e.target.checked }))
                  }
                  className="rounded"
                />
                <span className="text-sm text-gray-700">Mirror Mode</span>
              </label>
            </div>

            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.highlight_cues}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, highlight_cues: e.target.checked }))
                  }
                  className="rounded"
                />
                <span className="text-sm text-gray-700">Highlight Cues</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Teleprompter Display */}
      {exportedData ? (
        <div className="bg-black rounded-lg p-8 min-h-[500px]">
          <div
            className="teleprompter-text text-white text-center leading-relaxed"
            style={{
              fontSize: `${settings.font_size}px`,
              transform: settings.mirror_mode ? 'scaleX(-1)' : 'none',
            }}
          >
            {exportedData.formatted_script.split('\n\n').map((para, index) => (
              <p key={index} className="mb-6">
                {para.startsWith('>>>') ? (
                  <span className="text-yellow-400 font-bold">{para}</span>
                ) : (
                  para
                )}
              </p>
            ))}
          </div>

          {/* Timing Info */}
          <div className="mt-8 pt-4 border-t border-gray-700">
            <p className="text-gray-400 text-sm text-center">
              Total Duration: {formatTime(exportedData.total_duration)}
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-gray-900 rounded-lg p-8 min-h-[500px] flex items-center justify-center">
          <p className="text-gray-500">Click "Prepare Teleprompter" to format your script</p>
        </div>
      )}

      {/* Timing Markers */}
      {exportedData && exportedData.timing_markers.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <h3 className="font-medium mb-3">Section Timing</h3>
          <div className="flex flex-wrap gap-2">
            {exportedData.timing_markers.map((marker, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-gray-100 rounded-full text-sm"
              >
                {marker.section}: {formatTime(marker.time_seconds)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default TeleprompterView;
