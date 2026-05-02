import { useState } from 'react';
import type { University } from '../types/university';
import { FaDownload, FaUpload, FaTimes, FaCopy, FaCheck } from 'react-icons/fa';

interface DataManagementProps {
  universities: University[];
  onImport: (data: University[]) => Promise<void>;
  onClose: () => void;
}

export function DataManagement({ universities, onImport, onClose }: DataManagementProps) {
  const [importJson, setImportJson] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'view' | 'import' | 'export'>('view');
  const [copySuccess, setCopySuccess] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(universities, null, 2));
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      setError('Failed to copy to clipboard');
    }
  };

  const handleImport = async () => {
    try {
      const data = JSON.parse(importJson);
      if (!Array.isArray(data)) {
        throw new Error('Data must be an array of universities');
      }
      await onImport(data);
      onClose();
    } catch (err) {
      setError('Invalid JSON data');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Data Management</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <FaTimes size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex gap-4">
            <button
              onClick={() => setMode('export')}
              className={`flex-1 py-3 px-4 rounded-lg border-2 flex items-center justify-center gap-2 font-medium transition-colors ${
                mode === 'export'
                  ? 'border-blue-600 bg-blue-50 text-blue-600'
                  : 'border-gray-200 hover:border-blue-300 text-gray-600'
              }`}
            >
              <FaDownload /> Export Data
            </button>
            <button
              onClick={() => setMode('import')}
              className={`flex-1 py-3 px-4 rounded-lg border-2 flex items-center justify-center gap-2 font-medium transition-colors ${
                mode === 'import'
                  ? 'border-green-600 bg-green-50 text-green-600'
                  : 'border-gray-200 hover:border-green-300 text-gray-600'
              }`}
            >
              <FaUpload /> Import Data
            </button>
          </div>

          {mode === 'export' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-500">
                    {universities.length} universities found
                  </span>
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
                  >
                    {copySuccess ? <FaCheck /> : <FaCopy />}
                    {copySuccess ? 'Copied!' : 'Copy JSON'}
                  </button>
                </div>
                <pre className="text-xs text-gray-600 overflow-auto max-h-60 bg-white p-2 rounded border border-gray-200">
                  {JSON.stringify(universities, null, 2)}
                </pre>
              </div>
              <p className="text-sm text-gray-500">
                Copy this JSON data to back it up or transfer it to another device.
              </p>
            </div>
          )}

          {mode === 'import' && (
            <div className="space-y-4 animate-fadeIn">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Paste JSON Data
                </label>
                <textarea
                  value={importJson}
                  onChange={(e) => {
                    setImportJson(e.target.value);
                    setError(null);
                  }}
                  className="w-full h-60 p-3 text-sm font-mono border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder='[{"id": 1, "name": "Harvard University", ...}]'
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setMode('view')}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleImport}
                  disabled={!importJson.trim()}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Import Data
                </button>
              </div>
            </div>
          )}

          {mode === 'view' && (
            <div className="text-center py-8 text-gray-500">
              Select an option above to manage your university data.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
