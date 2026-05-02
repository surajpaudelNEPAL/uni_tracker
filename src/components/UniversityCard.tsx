import React from 'react';
import type { University } from '../types/university';
import { calculateDeadlineStatus } from '../utils/date.utils';
import { FaGraduationCap, FaPaperPlane, FaMoneyBillWave, FaClipboardList, FaEdit, FaTrashAlt, FaStar, FaMapMarkerAlt } from 'react-icons/fa';

interface UniversityCardProps {
  university: University;
  onEdit: (university: University) => void;
  onDelete: (id: number) => void;
}

export const UniversityCard: React.FC<UniversityCardProps> = ({ university, onEdit, onDelete }) => {
  const deadlineInfo = calculateDeadlineStatus(university.deadline);

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to remove ${university.name}?`)) {
      onDelete(university.id);
    }
  };

  return (
    <div className={`bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-200 hover:-translate-y-1 border-t-4 ${
      deadlineInfo.statusClass === 'status-urgent' ? 'border-red-500' :
      deadlineInfo.statusClass === 'status-warn' ? 'border-orange-500' :
      deadlineInfo.statusClass === 'status-safe' ? 'border-green-500' :
      'border-gray-400 opacity-70'
    }`}>
      {/* Header */}
      <div className="p-5 pb-3 flex justify-between items-start">
        <div>
          <h3 className="text-xl font-bold text-gray-800 mb-1">{university.name}</h3>
          <span className="text-sm text-gray-600 flex items-center gap-1">
            <FaMapMarkerAlt className="text-xs" />
            {university.country}
          </span>
        </div>
        {university.priority && (
          <span className="bg-yellow-400 text-gray-800 text-xs px-2 py-1 rounded-full font-bold flex items-center gap-1 shadow-sm">
            <FaStar className="text-xs" />
            Priority
          </span>
        )}
      </div>

      {/* Body */}
      <div className="px-5 pb-5 space-y-4">
        {/* Deadline Box */}
        <div className={`p-3 rounded-lg border-l-4 ${
          deadlineInfo.statusClass === 'status-urgent' ? 'bg-red-50 border-red-500' :
          deadlineInfo.statusClass === 'status-warn' ? 'bg-orange-50 border-orange-500' :
          deadlineInfo.statusClass === 'status-safe' ? 'bg-green-50 border-green-500' :
          'bg-gray-50 border-gray-400'
        }`}>
          <div className="text-sm text-gray-600">Deadline: {university.deadline}</div>
          <div className={`font-bold ${
            deadlineInfo.textClass === 'text-urgent' ? 'text-red-600' :
            deadlineInfo.textClass === 'text-warn' ? 'text-orange-600' :
            deadlineInfo.textClass === 'text-safe' ? 'text-green-600' :
            'text-gray-500 italic'
          }`}>
            {deadlineInfo.message}
          </div>
        </div>

        {/* Quick Links */}
        {(university.link || university.applyLink || university.scholarshipLink || university.criteriaLink) && (
          <div className="flex flex-wrap gap-2">
            {university.link && (
              <a href={university.link} target="_blank" rel="noopener noreferrer"
                className="text-xs px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors flex items-center gap-1.5 font-semibold">
                <FaGraduationCap /> Course
              </a>
            )}
            {university.applyLink && (
              <a href={university.applyLink} target="_blank" rel="noopener noreferrer"
                className="text-xs px-3 py-1.5 rounded-full bg-green-50 text-green-800 hover:bg-green-100 transition-colors flex items-center gap-1.5 font-semibold">
                <FaPaperPlane /> Apply
              </a>
            )}
            {university.scholarshipLink && (
              <a href={university.scholarshipLink} target="_blank" rel="noopener noreferrer"
                className="text-xs px-3 py-1.5 rounded-full bg-orange-50 text-orange-700 hover:bg-orange-100 transition-colors flex items-center gap-1.5 font-semibold">
                <FaMoneyBillWave /> Funds
              </a>
            )}
            {university.criteriaLink && (
              <a href={university.criteriaLink} target="_blank" rel="noopener noreferrer"
                className="text-xs px-3 py-1.5 rounded-full bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors flex items-center gap-1.5 font-semibold">
                <FaClipboardList /> Criteria
              </a>
            )}
          </div>
        )}

        {/* Custom Data */}
        {university.customData && Object.keys(university.customData).length > 0 && (
          <ul className="bg-gray-50 rounded-lg p-3 space-y-1 text-sm">
            {Object.entries(university.customData).map(([key, value]) => (
              <li key={key} className="flex justify-between border-b border-gray-200 pb-1 last:border-0">
                <span className="font-semibold text-gray-700">{key}:</span>
                <span className="text-gray-600">{value}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Notes */}
        {university.richNotes && university.richNotes !== '<p><br></p>' && (
          <div className="border-t pt-3">
            <span className="text-xs font-bold text-gray-500 uppercase mb-2 block">Notes & Requirements</span>
            <div className="text-sm text-gray-700 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: university.richNotes }} />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 p-4 bg-gray-50 border-t">
        <button
          onClick={() => onEdit(university)}
          className="px-3 py-2 text-sm bg-white text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors flex items-center gap-2 font-medium"
        >
          <FaEdit /> Edit
        </button>
        <button
          onClick={handleDelete}
          className="px-3 py-2 text-sm bg-white text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors flex items-center gap-2 font-medium"
        >
          <FaTrashAlt /> Remove
        </button>
      </div>
    </div>
  );
};
