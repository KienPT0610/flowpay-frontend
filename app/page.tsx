'use client';
import { useState, useEffect } from 'react';
import { useUserRole } from '@/hooks/useUserRole'; 
import { useAccount } from 'wagmi';

// Import Views
import EmployeeView from '@/components/roles/EmployeeDashboard';
import CreatorDashboard from '@/components/roles/CreatorDashboard';
import AuditorDashboard from '@/components/roles/AuditorDashboard';
import AdminDashboard from '@/components/roles/AdminDashboard';
import { CustomConnectBtn } from '@/components/CustomConnectBtn';

export default function Home() {
  const { isConnected } = useAccount();
  
  // Lấy quyền từ Hook
  const { isAdmin, isCreator, isAuditor, isLoading } = useUserRole();
  
  // State quản lý Tab đang chọn
  const [activeTab, setActiveTab] = useState<'employee' | 'creator' | 'auditor' | 'admin'>('employee');

  // Tự động chuyển Tab sang quyền cao nhất khi load xong
  useEffect(() => {
    if (isAdmin) setActiveTab('admin');
    else if (isCreator) setActiveTab('creator');
    else if (isAuditor) setActiveTab('auditor');
    else setActiveTab('employee');
  }, [isAdmin, isCreator, isAuditor]);

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6 md:p-10">
      <nav className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent">
          🌊 FlowPay
        </h1>
        <CustomConnectBtn />
      </nav>

      {!isConnected ? (
        <div className="text-center mt-20 text-gray-500">Please connect wallet.</div>
      ) : isLoading ? (
        <div className="text-center mt-20 animate-pulse">Checking Permissions...</div>
      ) : (
        <div className="max-w-6xl mx-auto">
          
          {/* TAB NAVIGATION: Chỉ hiện tab nếu user có quyền đó */}
          <div className="flex gap-2 mb-8 bg-gray-900 p-1 rounded-xl w-fit">
            
            <TabButton 
              active={activeTab === 'employee'} 
              onClick={() => setActiveTab('employee')}
              label="👷 Employee" 
            />

            {isCreator && (
              <TabButton 
                active={activeTab === 'creator'} 
                onClick={() => setActiveTab('creator')}
                label="👑 Creator" 
              />
            )}

            {isAuditor && (
              <TabButton 
                active={activeTab === 'auditor'} 
                onClick={() => setActiveTab('auditor')}
                label="🕵️ Auditor" 
              />
            )}

            {isAdmin && (
              <TabButton 
                active={activeTab === 'admin'} 
                onClick={() => setActiveTab('admin')}
                label="🛡️ Admin" 
              />
            )}
          </div>

          {/* RENDER VIEW THEO TAB */}
          <div className="animate-fade-in">
            {activeTab === 'employee' && <EmployeeView />}
            {activeTab === 'creator' && <CreatorDashboard />}
            {activeTab === 'auditor' && <AuditorDashboard />}
            {activeTab === 'admin' && <AdminDashboard />}
          </div>

        </div>
      )}
    </div>
  );
}

// Component nút Tab nhỏ gọn
const TabButton = ({ active, onClick, label }: any) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
      active 
        ? 'bg-gray-700 text-white shadow-lg' 
        : 'text-gray-400 hover:text-white hover:bg-gray-800'
    }`}
  >
    {label}
  </button>
);