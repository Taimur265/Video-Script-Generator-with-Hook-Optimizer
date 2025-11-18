import { useState, useCallback } from 'react';
import { scriptsApi, hooksApi, exportApi } from '../services/api';

export function useScriptGenerator() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [script, setScript] = useState(null);
  const [hooks, setHooks] = useState([]);

  const generateScript = useCallback(async (formData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await scriptsApi.generate(formData);
      setScript(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate script');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const generateHooks = useCallback(async (formData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await hooksApi.generate(formData);
      setHooks(response.data.hooks);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate hooks');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const exportTeleprompter = useCallback(async (scriptContent, settings = {}) => {
    try {
      const response = await exportApi.teleprompter({
        script_content: scriptContent,
        settings,
      });
      return response.data;
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to export');
      throw err;
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    loading,
    error,
    script,
    hooks,
    generateScript,
    generateHooks,
    exportTeleprompter,
    clearError,
    setScript,
  };
}
