import { useState } from 'react';
import { Shield } from 'lucide-react';
import MembershipLookup from './components/MembershipLookup';
import MembershipDetails from './components/MembershipDetails';
import RenewalForm from './components/RenewalForm';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import { Member } from './lib/supabase';

type View = 'lookup' | 'details' | 'renewal';

function App() {
  const [currentView, setCurrentView] = useState<View>('lookup');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);

  const handleMemberFound = (member: Member) => {
    setSelectedMember(member);
    setCurrentView('details');
  };

  const handleRenewClick = () => {
    setCurrentView('renewal');
  };

  const handleBackToLookup = () => {
    setCurrentView('lookup');
    setSelectedMember(null);
  };

  const handleBackToDetails = () => {
    setCurrentView('details');
  };

  const handleRenewalSuccess = () => {
    setCurrentView('lookup');
    setSelectedMember(null);
  };

  const handleAdminLogin = () => {
    setShowAdminLogin(false);
    setShowAdminDashboard(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 py-8 px-4">
      <div className="fixed top-4 right-4 z-40">
        <button
          onClick={() => setShowAdminLogin(true)}
          className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg transition-colors text-sm"
          title="دخول الإدارة"
        >
          <Shield className="w-5 h-5" />
          <span className="hidden sm:inline">إدارة</span>
        </button>
      </div>

      {currentView === 'lookup' && (
        <MembershipLookup onMemberFound={handleMemberFound} />
      )}

      {currentView === 'details' && selectedMember && (
        <MembershipDetails
          member={selectedMember}
          onRenewClick={handleRenewClick}
          onBackClick={handleBackToLookup}
        />
      )}

      {currentView === 'renewal' && selectedMember && (
        <RenewalForm
          member={selectedMember}
          onSuccess={handleRenewalSuccess}
          onCancel={handleBackToDetails}
        />
      )}

      {showAdminLogin && (
        <AdminLogin
          onLogin={handleAdminLogin}
          onClose={() => setShowAdminLogin(false)}
        />
      )}

      {showAdminDashboard && (
        <AdminDashboard
          onClose={() => setShowAdminDashboard(false)}
        />
      )}
    </div>
  );
}

export default App;
