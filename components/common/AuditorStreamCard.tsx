'use client';
import { useState, useEffect } from 'react';
import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { formatEther } from 'viem';
import { FLOWPAY_ADDRESS, FLOWPAY_ABI } from '@/constants';
import TransactionModal from './TransactionModel';
import { StreamData } from '@/types/StreamData.type';

export default function AuditorStreamCard({ streamId }: { streamId: bigint }) {
  // 1. Fetch Data
  const { data: streamData, refetch } = useReadContract({
    address: FLOWPAY_ADDRESS,
    abi: FLOWPAY_ABI,
    functionName: 'getStream',
    args: [streamId],
    query: { refetchInterval: 5000 }
  });

  const stream = streamData as StreamData;

  // 2. Write Hook
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (isPending || hash) setIsModalOpen(true);
  }, [isPending, hash]);

  useEffect(() => {
    if (isConfirmed) refetch(); // Reload data sau khi release xong
  }, [isConfirmed, refetch]);

  if (!stream) return null;

  // Logic kiểm tra điều kiện Release
  const isMilestoneSet = stream.milestoneAmount > 0n;
  const isReleased = stream.isMilestoneReleased;
  const isCancelled = stream.status === 4; // Enum Cancelled
  
  const canRelease = isMilestoneSet && !isReleased && !isCancelled;

  const handleRelease = () => {
    writeContract({
      address: FLOWPAY_ADDRESS,
      abi: FLOWPAY_ABI,
      functionName: 'releaseMilestone',
      args: [streamId],
    });
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (isConfirmed || error) reset();
  };

  // Helper format
  const fmt = (val: bigint) => Number(formatEther(val)).toFixed(2);

  return (
    <>
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 shadow-lg relative overflow-hidden">
        
        {/* Banner trạng thái */}
        {isReleased && (
          <div className="absolute top-0 right-0 bg-green-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
            ✅ RELEASED
          </div>
        )}
        {!isMilestoneSet && (
          <div className="absolute top-0 right-0 bg-gray-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
            NO MILESTONE
          </div>
        )}

        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-purple-400 font-mono font-bold text-lg">STREAM #{streamId.toString()}</h3>
            <p className="text-xs text-gray-500">Sender: {stream.sender.substring(0, 8)}...</p>
            <p className="text-xs text-gray-500">Recipient: {stream.recipient.substring(0, 8)}...</p>
          </div>
          <div className="text-right">
             <p className="text-gray-400 text-xs">Total Deposit</p>
             <p className="font-bold text-white">{fmt(stream.depositAmount)} MCK</p>
          </div>
        </div>

        {/* Milestone Box - Điểm nhấn */}
        <div className={`p-4 rounded-lg border ${canRelease ? 'bg-purple-900/20 border-purple-500/50' : 'bg-gray-900 border-gray-700'}`}>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-300 font-bold">🎯 Milestone Bonus</span>
            <span className="text-xl font-bold text-white">{fmt(stream.milestoneAmount)} MCK</span>
          </div>
          
          {/* Nút Release */}
          {canRelease ? (
            <button
              onClick={handleRelease}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded-lg transition shadow-lg shadow-purple-900/20"
            >
              🔓 Release Milestone
            </button>
          ) : (
            <button disabled className="w-full bg-gray-700 text-gray-500 font-bold py-2 rounded-lg cursor-not-allowed">
              {isReleased ? 'Already Released' : isCancelled ? 'Stream Cancelled' : 'No Action Needed'}
            </button>
          )}
        </div>

        {/* Time Info */}
        <div className="mt-4 flex gap-4 text-xs text-gray-500">
           <span>Start: {new Date(Number(stream.startTime) * 1000).toLocaleDateString()}</span>
           <span>End: {new Date(Number(stream.stopTime) * 1000).toLocaleDateString()}</span>
        </div>

      </div>

      {/* Transaction Popup */}
      <TransactionModal 
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Releasing Milestone Bonus"
        hash={hash}
        isPendingWallet={isPending}
        isConfirming={isConfirming}
        isConfirmed={isConfirmed}
        error={error}
      />
    </>
  );
}