'use client';
import { useAccount } from 'wagmi';
import { useAuditorStreams } from '@/hooks/useAuditorStream';
import AuditorStreamCard from './common/AuditorStreamCard';

export default function AuditorStreamList() {
  const { isConnected } = useAccount();
  const { pendingStreamIds, historyStreamIds, isLoading } = useAuditorStreams();

  if (!isConnected) return null;

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-2 gap-6">
        {[1, 2].map((i) => (
          <div key={i} className="h-64 bg-gray-800 rounded-2xl animate-pulse border border-gray-700"></div>
        ))}
      </div>
    );
  }

  if (pendingStreamIds.length === 0) {
    return (
      <div className="text-center py-20 bg-gray-800/50 rounded-2xl border border-gray-700 border-dashed">
        <p className="text-2xl text-gray-500">📭</p>
        <p className="text-gray-400 mt-2">
          You don&apos;t have any streams pending audit.
        </p>
      </div>
    );
  }

  if (historyStreamIds.length === 0) {
    return (
      <div className="text-center py-20 bg-gray-800/50 rounded-2xl border border-gray-700 border-dashed">
        <p className="text-2xl text-gray-500">📭</p>
        <p className="text-gray-400 mt-2">
          You don&apos;t have any audited streams in history.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h2 className="text-xl font-bold text-white flex items-center gap-2">
        📂 Your Active Contracts 
        <span className="bg-blue-600 text-xs px-2 py-1 rounded-full">{pendingStreamIds.length}</span>
      </h2>
      
      {/* Grid Layout hiển thị các thẻ */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {pendingStreamIds.map((id) => (
          <AuditorStreamCard key={id.toString()} streamId={id} />
        ))}
      </div>

      <h2 className="text-xl font-bold text-white flex items-center gap-2">
        🗂️ Audit History 
        <span className="bg-blue-600 text-xs px-2 py-1 rounded-full">{historyStreamIds.length}</span>
      </h2>
      
      {/* Grid Layout hiển thị các thẻ */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {historyStreamIds.map((id) => (
          <AuditorStreamCard key={id.toString()} streamId={id} />
        ))}
      </div>
    </div>
  );
}