'use client';
import EmployeeStreamList from '../EmployeeStreamList'; // Import component list

export default function EmployeeDashboard() {
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-end border-b border-gray-800 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">👷 Employee Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Track your real-time earnings & withdraw instantly.</p>
        </div>
      </div>

      {/* Hiển thị danh sách Stream tự động */}
      <EmployeeStreamList />

      {/* Footer */}
      <div className="text-center text-xs text-gray-600 pt-10">
        <p>Data synced from Sepolia Network.</p>
      </div>
    </div>
  );
}