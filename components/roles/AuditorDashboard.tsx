'use client';
import { useState } from 'react';
import { useReadContract } from 'wagmi';
import { FLOWPAY_ADDRESS, FLOWPAY_ABI } from '@/constants';
import AuditorStreamCard from '../common/AuditorStreamCard';
import AuditorStreamList from '../AuditorStreamList';

export default function AuditorDashboard() {
  const [inputId, setInputId] = useState('');
  const [searchId, setSearchId] = useState<bigint | null>(null);

  // Helper: Lấy tổng số Stream hiện có để validate ID
  const { data: totalStream } = useReadContract({
    address: FLOWPAY_ADDRESS,
    abi: FLOWPAY_ABI,
    functionName: 'getTotalStreams', // Cần đảm bảo biến này public trong contract
  });

  const handleSearch = () => {
    if (!inputId) return;
    const id = BigInt(inputId);
    console.log("Searching for Stream ID:", id);
    
    // Validate ID cơ bản
    if (totalStream && id > (totalStream as bigint)) {
      alert("Stream ID does not exist yet!");
      return;
    }
    setSearchId(id);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header Panel */}
      <div className="bg-purple-900/20 p-8 rounded-2xl border border-purple-800 relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-purple-400 mb-2">🕵️ Auditor Console</h2>
          <p className="text-gray-300 max-w-lg">
            Verify deliverables and authorize milestone releases. Your approval triggers immediate fund transfer to employees.
          </p>
        </div>
        {/* Decor background */}
        <div className="absolute -right-10 -bottom-10 text-9xl opacity-10 grayscale">⚖️</div>
      </div>

      {/* Search Bar */}
      <div className="flex gap-4 max-w-lg mx-auto">
        <input
          type="number"
          placeholder="Enter Stream ID to audit (e.g. 1)"
          value={inputId}
          onChange={(e) => setInputId(e.target.value)}
          className="flex-1 bg-gray-800 border border-gray-700 text-white p-4 rounded-xl focus:outline-none focus:border-purple-500 text-lg"
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button 
          onClick={handleSearch}
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-8 rounded-xl transition"
        >
          🔍 Search
        </button>
      </div>

      {/* Kết quả tìm kiếm */}
      {searchId ? (
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-2 mb-4 text-gray-400">
            <span>Result for ID:</span>
            <span className="font-mono text-white font-bold">#{searchId.toString()}</span>
          </div>
          <AuditorStreamCard streamId={searchId} />
        </div>
      ) : (
        // Empty State: Gợi ý hoặc hướng dẫn
        <div className="text-center py-10">
           <p className="text-gray-500 text-sm">Please enter a Stream ID above to begin auditing.</p>
        </div>
      )}
      
      <AuditorStreamList />
    </div>
  );
}