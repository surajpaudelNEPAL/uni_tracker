import React, { useState, useEffect, useRef } from 'react';
import type { University, UniversityFormData } from '../types/university';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { FaStar, FaTimes, FaPlus, FaCalendarPlus } from 'react-icons/fa';
import { CalendarService } from '../services/calendar.service';

interface UniversityFormProps {
  university?: University;
  onSubmit: (data: University) => void;
  onCancel: () => void;
}

export const UniversityForm: React.FC<UniversityFormProps> = ({ university, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<UniversityFormData>({
    name: '',
    country: '',
    link: '',
    deadline: '',
    priority: false,
    scholarshipLink: '',
    criteriaLink: '',
    applyLink: '',
    richNotes: '',
    customData: {},
  });

  const [customFields, setCustomFields] = useState<Array<{ key: string; value: string }>>([]);
  const [syncCalendar, setSyncCalendar] = useState(false);
  const [calendarError, setCalendarError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const quillRef = useRef<ReactQuill>(null);

  useEffect(() => {
    if (university) {
      setFormData(university);
      if (university.customData) {
        setCustomFields(Object.entries(university.customData).map(([key, value]) => ({ key, value })));
      }
    }
  }, [university]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setCalendarError(null);

    const customData: Record<string, string> = {};
    customFields.forEach(({ key, value }) => {
      if (key.trim() && value.trim()) {
        customData[key.trim()] = value.trim();
      }
    });

    const submitData: University = {
      ...formData,
      id: university?.id || Date.now(),
      customData,
    };

    if (syncCalendar && formData.deadline) {
      try {
        await CalendarService.addDeadlineEvent(formData.name, formData.deadline);
      } catch (err: any) {
        setCalendarError(err.message || 'Calendar permission denied. Please sign in with Google to use this feature.');
        setIsSubmitting(false);
        return; // Wait for user to retry or uncheck
      }
    }

    setIsSubmitting(false);
    onSubmit(submitData);
  };

  const addCustomField = () => {
    setCustomFields([...customFields, { key: '', value: '' }]);
  };

  const removeCustomField = (index: number) => {
    setCustomFields(customFields.filter((_, i) => i !== index));
  };

  const updateCustomField = (index: number, field: 'key' | 'value', newValue: string) => {
    const updated = [...customFields];
    updated[index][field] = newValue;
    setCustomFields(updated);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6 space-y-6">
      {/* Basic Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-gray-800">Basic Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">University Name*</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. TU Delft"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Country*</label>
            <input
              type="text"
              required
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              placeholder="e.g. Netherlands"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Course Link</label>
          <input
            type="url"
            value={formData.link}
            onChange={(e) => setFormData({ ...formData, link: e.target.value })}
            placeholder="https://..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Deadline & Priority */}
      <div className="border-t pt-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Application Deadline*</label>
            <input
              type="date"
              required
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                <FaStar className="text-yellow-500" /> High Priority
              </span>
            </label>
          </div>
        </div>
        <div className="flex items-center mt-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={syncCalendar}
              onChange={(e) => setSyncCalendar(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <FaCalendarPlus className="text-blue-500" /> Sync Deadline to Google Calendar
            </span>
          </label>
        </div>
        {calendarError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 mt-2 flex items-center justify-between">
            <span>{calendarError}</span>
            <button type="button" onClick={() => setCalendarError(null)} className="text-red-500 hover:text-red-700">
              <FaTimes />
            </button>
          </div>
        )}
      </div>

      {/* Links */}
      <div className="border-t pt-4 space-y-4">
        <h3 className="text-lg font-bold text-gray-800">Finances & Scholarships</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Scholarship Link</label>
            <input
              type="url"
              value={formData.scholarshipLink}
              onChange={(e) => setFormData({ ...formData, scholarshipLink: e.target.value })}
              placeholder="https://..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Criteria Link</label>
            <input
              type="url"
              value={formData.criteriaLink}
              onChange={(e) => setFormData({ ...formData, criteriaLink: e.target.value })}
              placeholder="https://..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Apply Link</label>
          <input
            type="url"
            value={formData.applyLink}
            onChange={(e) => setFormData({ ...formData, applyLink: e.target.value })}
            placeholder="https://..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Notes */}
      <div className="border-t pt-4 space-y-4">
        <h3 className="text-lg font-bold text-gray-800">Requirements & Notes</h3>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Required Documents & Notes</label>
          <ReactQuill
            ref={quillRef}
            theme="snow"
            value={formData.richNotes}
            onChange={(value) => setFormData({ ...formData, richNotes: value })}
            placeholder="Paste requirements, IELTS scores, or checklist notes here..."
            className="bg-white"
          />
        </div>

        {/* Custom Fields */}
        <div className="mt-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Additional Short Info (Key: Value)</label>
          <div className="space-y-2">
            {customFields.map((field, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={field.key}
                  onChange={(e) => updateCustomField(index, 'key', e.target.value)}
                  placeholder="Key (e.g. Tuition)"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="text"
                  value={field.value}
                  onChange={(e) => updateCustomField(index, 'value', e.target.value)}
                  placeholder="Value (e.g. €15,000)"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => removeCustomField(index)}
                  className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <FaTimes />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addCustomField}
            className="mt-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2 text-sm font-medium"
          >
            <FaPlus /> Add Short Field
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
        >
          {isSubmitting ? 'Saving...' : (university ? 'Update University' : 'Save University')}
        </button>
      </div>
    </form>
  );
};
