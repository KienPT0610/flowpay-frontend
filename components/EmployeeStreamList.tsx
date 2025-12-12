'use client';
import { useState } from 'react';
import { useAccount } from 'wagmi';
import StreamCard from './common/StreamCard';
import { StreamMeta, useUserStreams } from '@/hooks/useUserStream';

// Định nghĩa các tab filter
const FILTERS = [
  { label: 'ALL', value: -1 },
  { label: 'RUNNING', value: 0 }, // Active
  { label: 'PAUSED', value: 3 },
  { label: 'COMPLETED', value: 2 },
  { label: 'CANCELLED', value: 4 },
];

export default function EmployeeStreamList() {
  const { isConnected } = useAccount();
  const { myStreams, isLoading } = useUserStreams();
  
  // State lưu trạng thái lọc hiện tại (-1 là lấy tất cả)
  const [activeFilter, setActiveFilter] = useState(-1);

  if (!isConnected) return null;

  if (isLoading) {
    return <div className="text-center py-10 animate-pulse text-gray-500">Loading your streams...</div>;
  }

  // --- LOGIC LỌC ---
  const filteredStreams = myStreams.filter((stream: StreamMeta) => {
    if (activeFilter === -1) return true; // Lấy hết
    if (activeFilter === 0) {
        // Active bao gồm cả trạng thái 0 (Active) và 1 (Milestone Unlocked)
        return stream.status === 0 || stream.status === 1;
    }
    return stream.status === activeFilter;
  });

  return (
    <div className="space-y-6">
      
      {/* 1. Header & Filter Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          📂 Your Contracts 
          <span className="bg-gray-700 text-gray-300 text-xs px-2 py-1 rounded-full">
            {filteredStreams.length}
          </span>
        </h2>

        {/* Thanh Filter */}
        <div className="flex gap-1 bg-gray-900 p-1 rounded-lg overflow-x-auto max-w-full">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              onClick={() => setActiveFilter(f.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition whitespace-nowrap ${
                activeFilter === f.value
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      
      {/* 2. Grid Layout hiển thị các thẻ */}
      {filteredStreams.length > 0 ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 animate-fade-in">
          {filteredStreams.map((stream) => (
            <StreamCard key={stream.id.toString()} streamId={stream.id} />
          ))}
        </div>
      ) : (
        // Empty State
        <div className="text-center py-20 bg-gray-800/30 rounded-2xl border border-gray-700 border-dashed">
          <p className="text-4xl mb-2">🕵️‍♂️</p>
          <p className="text-gray-400">No streams found with this status.</p>
          {activeFilter !== -1 && (
             <button 
                onClick={() => setActiveFilter(-1)}
                className="mt-4 text-blue-400 text-sm hover:underline"
             >
                Clear filter
             </button>
          )}
        </div>
      )}
    </div>
  );
}