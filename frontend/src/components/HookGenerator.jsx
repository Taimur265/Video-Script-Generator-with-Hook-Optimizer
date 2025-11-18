import React, { useState } from 'react';
import { Loader2, Zap, Copy, RefreshCw, Info } from 'lucide-react';
import { hooksApi } from '../services/api';

function HookGenerator({ onGenerate, hooks, loading }) {
  const [formData, setFormData] = useState({
    topic: '',
    platform: 'youtube',
    target_audience: '',
    tone: 'engaging',
    num_variations: 3,
  });

  const [tips, setTips] = useState(null);
  const [selectedHook, setSelectedHook] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'num_variations' ? parseInt(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onGenerate(formData);

    // Fetch platform tips
    try {
      const tipsRes = await hooksApi.getTips(formData.platform);
      setTips(tipsRes.data);
    } catch (err) {
      console.error('Failed to fetch tips:', err);
    }
  };

  const copyHook = (hook) => {
    navigator.clipboard.writeText(hook);
    setSelectedHook(hook);
    setTimeout(() => setSelectedHook(null), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Form */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Zap className="text-yellow-500" />
          Hook Optimizer
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Topic *
            </label>
            <input
              type="text"
              name="topic"
              value={formData.topic}
              onChange={handleChange}
              placeholder="What's your video about?"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Platform
              </label>
              <select
                name="platform"
                value={formData.platform}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="tiktok">TikTok</option>
                <option value="youtube">YouTube</option>
                <option value="instagram">Instagram</option>
                <option value="linkedin">LinkedIn</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Variations
              </label>
              <select
                name="num_variations"
                value={formData.num_variations}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value={3}>3 hooks</option>
                <option value={5}>5 hooks</option>
                <option value={7}>7 hooks</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Target Audience
            </label>
            <input
              type="text"
              name="target_audience"
              value={formData.target_audience}
              onChange={handleChange}
              placeholder="Who are you trying to reach?"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tone
            </label>
            <select
              name="tone"
              value={formData.tone}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="engaging">Engaging</option>
              <option value="urgent">Urgent</option>
              <option value="curious">Curious</option>
              <option value="shocking">Shocking</option>
              <option value="educational">Educational</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading || !formData.topic}
            className="w-full bg-yellow-500 text-white py-3 px-4 rounded-lg font-medium
              hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed
              flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Generating Hooks...
              </>
            ) : (
              <>
                <Zap size={20} />
                Generate Hooks
              </>
            )}
          </button>
        </form>

        {/* Platform Tips */}
        {tips && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-medium text-sm mb-2 flex items-center gap-2">
              <Info size={16} className="text-blue-500" />
              {tips.platform.charAt(0).toUpperCase() + tips.platform.slice(1)} Hook Tips
            </h3>
            <p className="text-xs text-gray-600 mb-2">
              Duration: {tips.duration} | Words: {tips.word_count}
            </p>
            <ul className="text-sm text-gray-600 space-y-1">
              {tips.tips.map((tip, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-blue-500">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Generated Hooks */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-lg font-semibold mb-4">Generated Hooks</h2>

        {hooks.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <Zap size={48} className="mx-auto mb-4 opacity-50" />
            <p>Generate hooks to see them here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {hooks.map((hook, index) => (
              <div
                key={index}
                className="p-4 border rounded-lg hover:border-yellow-300 hover:bg-yellow-50 transition-colors"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <span className="text-xs font-medium text-gray-500 mb-1 block">
                      Hook #{index + 1}
                    </span>
                    <p className="text-gray-800">{hook}</p>
                  </div>
                  <button
                    onClick={() => copyHook(hook)}
                    className={`p-2 rounded transition-colors ${
                      selectedHook === hook
                        ? 'bg-green-100 text-green-600'
                        : 'hover:bg-gray-100 text-gray-500'
                    }`}
                    title="Copy hook"
                  >
                    <Copy size={16} />
                  </button>
                </div>
              </div>
            ))}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-2 text-sm text-gray-600 hover:text-gray-800 flex items-center justify-center gap-2"
            >
              <RefreshCw size={16} />
              Regenerate
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default HookGenerator;
