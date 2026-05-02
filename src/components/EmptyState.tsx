import React from 'react';
import { FaFolderOpen } from 'react-icons/fa';

export const EmptyState: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <FaFolderOpen className="text-6xl text-gray-300 mb-4" />
      <p className="text-gray-500 text-lg">No universities added yet. Time to research!</p>
    </div>
  );
};
