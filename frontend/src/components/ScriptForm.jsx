import React, { useState, useEffect } from 'react';
import { scriptsApi } from '../services/api';
import { Loader2, Sparkles } from 'lucide-react';

function ScriptForm({ onGenerate, loading }) {
  const [formData, setFormData] = useState({
    topic: '',
    platform: 'youtube',
    structure: 'problem_agitate_solve',
    target_duration: 60,
    target_audience: '',
    tone: 'engaging',
    key_points: '',
    include_hook: true,
    include_cta: true,
  });

  const [structures, setStructures] = useState([]);
  const [platforms, setPlatforms] = useState([]);

  useEffect(() => {
    // Fetch available structures and platforms
    const fetchOptions = async () => {
      try {
        const [structuresRes, platformsRes] = await Promise.all([
          scriptsApi.getStructures(),
          scriptsApi.getPlatforms(),
        ]);
        setStructures(structuresRes.data.structures);
        setPlatforms(platformsRes.data.platforms);
      } catch (err) {
        console.error('Failed to fetch options:', err);
      }
    };
    fetchOptions();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      target_duration: parseInt(formData.target_duration),
      key_points: formData.key_points
        ? formData.key_points.split(',').map((p) => p.trim())
        : null,
    };
    await onGenerate(data);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <h2 className="text-lg font-semibold mb-4">Script Configuration</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Topic */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Topic *
          </label>
          <input
            type="text"
            name="topic"
            value={formData.topic}
            onChange={handleChange}
            placeholder="e.g., How to increase productivity with AI tools"
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            required
          />
        </div>

        {/* Platform & Structure */}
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
              {platforms.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Structure
            </label>
            <select
              name="structure"
              value={formData.structure}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              {structures.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Duration & Tone */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Duration (seconds)
            </label>
            <input
              type="number"
              name="target_duration"
              value={formData.target_duration}
              onChange={handleChange}
              min="15"
              max="600"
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
              <option value="professional">Professional</option>
              <option value="casual">Casual</option>
              <option value="educational">Educational</option>
              <option value="entertaining">Entertaining</option>
              <option value="inspirational">Inspirational</option>
            </select>
          </div>
        </div>

        {/* Target Audience */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Target Audience
          </label>
          <input
            type="text"
            name="target_audience"
            value={formData.target_audience}
            onChange={handleChange}
            placeholder="e.g., Small business owners aged 25-45"
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {/* Key Points */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Key Points (comma-separated)
          </label>
          <textarea
            name="key_points"
            value={formData.key_points}
            onChange={handleChange}
            placeholder="e.g., Time savings, Cost reduction, Better results"
            rows={2}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {/* Options */}
        <div className="flex gap-6">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="include_hook"
              checked={formData.include_hook}
              onChange={handleChange}
              className="rounded text-primary-500"
            />
            <span className="text-sm text-gray-700">Include optimized hook</span>
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="include_cta"
              checked={formData.include_cta}
              onChange={handleChange}
              className="rounded text-primary-500"
            />
            <span className="text-sm text-gray-700">Include CTA</span>
          </label>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !formData.topic}
          className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg font-medium
            hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed
            flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles size={20} />
              Generate Script
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export default ScriptForm;
