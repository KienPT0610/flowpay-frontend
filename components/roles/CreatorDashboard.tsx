'use client';
import { useCreatorStreams } from '@/hooks/useCreatorStream';
import CreateStreamForm from '../CreateStreamForm';
import CreatorStreamCard from '../common/CreatorStreamCard';

export default function CreatorDashboard() {
  const { creatorStreamIds, isLoading } = useCreatorStreams();

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Phần 1: Form Tạo Mới */}
      <div className="bg-blue-900/20 p-6 rounded-2xl border border-blue-800">
        <h2 className="text-xl font-bold text-blue-400 mb-2">👑 Creator Panel</h2>
        <p className="text-gray-400 mb-6 text-sm">Create and manage salary streams for your employees.</p>
        <CreateStreamForm />
      </div>

      {/* Phần 2: Danh sách quản lý */}
      <div>
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          🛠 Manage Your Streams
          <span className="bg-gray-700 text-xs px-2 py-1 rounded-full text-gray-300">
            {creatorStreamIds.length}
          </span>
        </h3>

        {isLoading ? (
          <div className="text-center py-10 animate-pulse text-gray-500">Loading your streams...</div>
        ) : creatorStreamIds.length === 0 ? (
          <div className="text-center py-10 bg-gray-800/30 rounded-xl border border-gray-700 border-dashed text-gray-500">
            You haven&apos;t created any streams yet.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {creatorStreamIds.map((id) => (
              <CreatorStreamCard key={id.toString()} streamId={id} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}