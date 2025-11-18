import React, { useState } from 'react';
import { BarChart3, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { analyticsApi } from '../services/api';

function AnalyticsPanel({ script }) {
  const [analyticsData, setAnalyticsData] = useState({
    views: '',
    watch_time_seconds: '',
    retention_rate: '',
    engagement_rate: '',
    click_through_rate: '',
  });

  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAnalyticsData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!script) return;

    setLoading(true);
    try {
      // Convert string inputs to numbers
      const analytics = {
        script_id: script.title.replace(/\s+/g, '-').toLowerCase(),
        views: parseInt(analyticsData.views) || 0,
        watch_time_seconds: parseFloat(analyticsData.watch_time_seconds) || 0,
        retention_rate: parseFloat(analyticsData.retention_rate) / 100 || 0,
        engagement_rate: parseFloat(analyticsData.engagement_rate) / 100 || 0,
        click_through_rate: parseFloat(analyticsData.click_through_rate) / 100 || 0,
        platform: 'youtube', // Default platform
      };

      // Store analytics
      await analyticsApi.store(analytics);

      // Generate feedback
      const feedbackRes = await analyticsApi.generateFeedback(
        analytics.script_id,
        script.full_script,
        analytics
      );

      setFeedback(feedbackRes.data);
    } catch (err) {
      console.error('Failed to generate feedback:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuggestions = async (platform) => {
    try {
      const res = await analyticsApi.getSuggestions(platform);
      setSuggestions(res.data);
    } catch (err) {
      console.error('Failed to fetch suggestions:', err);
    }
  };

  if (!script) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
        <BarChart3 size={48} className="mx-auto mb-4 text-gray-300" />
        <p className="text-gray-500">Generate a script first to track analytics</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Input Form */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <BarChart3 className="text-blue-500" />
          Performance Analytics
        </h2>

        <p className="text-sm text-gray-500 mb-4">
          Enter your video's performance metrics to receive AI-powered feedback and improvement suggestions.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Views
              </label>
              <input
                type="number"
                name="views"
                value={analyticsData.views}
                onChange={handleChange}
                placeholder="e.g., 1000"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Avg Watch Time (seconds)
              </label>
              <input
                type="number"
                name="watch_time_seconds"
                value={analyticsData.watch_time_seconds}
                onChange={handleChange}
                placeholder="e.g., 45"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Retention Rate (%)
            </label>
            <input
              type="number"
              name="retention_rate"
              value={analyticsData.retention_rate}
              onChange={handleChange}
              placeholder="e.g., 45"
              min="0"
              max="100"
              step="0.1"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Engagement Rate (%)
              </label>
              <input
                type="number"
                name="engagement_rate"
                value={analyticsData.engagement_rate}
                onChange={handleChange}
                placeholder="e.g., 5"
                min="0"
                max="100"
                step="0.01"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CTR (%)
              </label>
              <input
                type="number"
                name="click_through_rate"
                value={analyticsData.click_through_rate}
                onChange={handleChange}
                placeholder="e.g., 2"
                min="0"
                max="100"
                step="0.01"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium
              hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed
              flex items-center justify-center gap-2"
          >
            {loading ? (
              'Analyzing...'
            ) : (
              <>
                <TrendingUp size={20} />
                Get Feedback
              </>
            )}
          </button>
        </form>

        {/* Quick Suggestions */}
        <div className="mt-6 pt-6 border-t">
          <h3 className="text-sm font-medium mb-3">Platform Suggestions</h3>
          <div className="flex gap-2">
            {['youtube', 'tiktok', 'instagram', 'linkedin'].map((platform) => (
              <button
                key={platform}
                onClick={() => fetchSuggestions(platform)}
                className="px-3 py-1 text-sm border rounded-full hover:bg-gray-50 capitalize"
              >
                {platform}
              </button>
            ))}
          </div>

          {suggestions && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-sm mb-2 capitalize">
                {suggestions.platform} Insights
              </h4>
              <ul className="text-sm text-gray-600 space-y-1">
                {suggestions.suggestions.map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-blue-500">•</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Feedback Display */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-lg font-semibold mb-4">Performance Feedback</h2>

        {!feedback ? (
          <div className="text-center text-gray-500 py-12">
            <TrendingUp size={48} className="mx-auto mb-4 opacity-50" />
            <p>Enter your analytics to receive feedback</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Hook Performance */}
            <div className="p-4 bg-yellow-50 rounded-lg">
              <h3 className="font-medium text-sm mb-2 flex items-center gap-2">
                <AlertCircle size={16} className="text-yellow-600" />
                Hook Performance
              </h3>
              <p className="text-sm text-gray-700">{feedback.hook_performance}</p>
            </div>

            {/* CTA Performance */}
            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-medium text-sm mb-2 flex items-center gap-2">
                <CheckCircle size={16} className="text-purple-600" />
                CTA Performance
              </h3>
              <p className="text-sm text-gray-700">{feedback.cta_performance}</p>
            </div>

            {/* Improvements */}
            <div>
              <h3 className="font-medium text-sm mb-2">Key Improvements</h3>
              <ul className="space-y-2">
                {feedback.improvements.map((improvement, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-gray-700"
                  >
                    <span className="text-green-500 mt-0.5">✓</span>
                    {improvement}
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommended Changes */}
            <div>
              <h3 className="font-medium text-sm mb-2">Recommended Script Changes</h3>
              <ul className="space-y-2">
                {feedback.recommended_changes.map((change, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-gray-700 p-2 bg-blue-50 rounded"
                  >
                    <span className="text-blue-500">→</span>
                    {change}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AnalyticsPanel;
