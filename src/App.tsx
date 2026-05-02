import { useState, useEffect } from 'react';
import type { University } from './types/university';
import { useUniversities } from '@hooks/useUniversities';
import { UniversityCard } from '@components/UniversityCard';
import { UniversityForm } from '@components/UniversityForm';
import { EmptyState } from '@components/EmptyState';
import { DataManagement } from '@components/DataManagement';
import { FaUniversity, FaDatabase, FaSignOutAlt } from 'react-icons/fa';
import { Auth } from '@components/Auth';
import { auth } from './services/firebase.config';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const { universities, loading, addUniversity, updateUniversity, deleteUniversity, importData } = useUniversities();
  const [showForm, setShowForm] = useState(false);
  const [showDataManagement, setShowDataManagement] = useState(false);
  const [editingUniversity, setEditingUniversity] = useState<University | undefined>();

  const handleEdit = (university: University) => {
    setEditingUniversity(university);
    setShowForm(true);
    // Smooth scroll to form
    setTimeout(() => {
      document.getElementById('form-container')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSubmit = async (data: University) => {
    if (editingUniversity) {
      await updateUniversity(data);
    } else {
      await addUniversity(data);
    }
    setShowForm(false);
    setEditingUniversity(undefined);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingUniversity(undefined);
  };

  const toggleForm = () => {
    if (showForm) {
      handleCancel();
    } else {
      setShowForm(true);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <FaUniversity className="text-blue-600" />
            Master's Applications
          </h1>
          <div className="flex gap-3">
            <button
              onClick={() => signOut(auth)}
              className="px-4 py-3 bg-white text-gray-600 rounded-lg hover:bg-gray-50 transition-colors font-semibold shadow-sm border border-gray-200 flex items-center gap-2"
              title="Sign Out"
            >
              <FaSignOutAlt />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
            <button
              onClick={() => setShowDataManagement(true)}
              className="px-4 py-3 bg-white text-gray-600 rounded-lg hover:bg-gray-50 transition-colors font-semibold shadow-sm border border-gray-200 flex items-center gap-2"
              title="Manage Data"
            >
              <FaDatabase />
              <span className="hidden sm:inline">Data</span>
            </button>
            <button
              onClick={toggleForm}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold shadow-md hover:shadow-lg"
            >
              {showForm ? (editingUniversity ? 'Cancel Edit' : 'Close Form') : 'Add New University'}
            </button>
          </div>
        </header>

        {/* Form */}
        {showForm && (
          <div id="form-container" className="mb-8 animate-fadeIn">
            <UniversityForm
              university={editingUniversity}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
            />
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading universities...</p>
          </div>
        )}

        {/* University List */}
        {!loading && universities.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {universities.map((university) => (
              <UniversityCard
                key={university.id}
                university={university}
                onEdit={handleEdit}
                onDelete={deleteUniversity}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && universities.length === 0 && <EmptyState />}

        {/* Data Management Modal */}
        {showDataManagement && (
          <DataManagement
            universities={universities}
            onImport={importData}
            onClose={() => setShowDataManagement(false)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
