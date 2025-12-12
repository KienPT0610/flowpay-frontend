'use client';
import { useState, useEffect } from 'react';
import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { formatEther } from 'viem';
import { FLOWPAY_ADDRESS, FLOWPAY_ABI } from '@/constants';
import TransactionModal from './TransactionModel';

export default function CreatorStreamCard({ streamId }: { streamId: bigint }) {
  // 1. Read Data
  const { data: streamData, refetch } = useReadContract({
    address: FLOWPAY_ADDRESS,
    abi: FLOWPAY_ABI,
    functionName: 'getStream',
    args: [streamId],
  });
  const stream = streamData as any;

  // 2. Write Contract
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionType, setActionType] = useState(''); // Để hiển thị title cho Modal

  useEffect(() => {
    if (isPending || hash) setIsModalOpen(true);
  }, [isPending, hash]);

  useEffect(() => {
    if (isConfirmed) refetch();
  }, [isConfirmed, refetch]);

  if (!stream) return null;

  // --- LOGIC TRẠNG THÁI ---
  // Status: 0:Active, 1:Unlocked, 2:Completed, 3:Paused, 4:Cancelled
  const status = stream.status;
  const isPaused = status === 3;
  const isCancelled = status === 4;
  const isCompleted = status === 2;
  const isActive = status === 0 || status === 1;

  // --- ACTIONS ---
  
  const handlePause = () => {
    setActionType('Pausing Stream');
    writeContract({
      address: FLOWPAY_ADDRESS,
      abi: FLOWPAY_ABI,
      functionName: 'setPaused',
      args: [streamId, true], // true = pause
    });
  };

  const handleResume = () => {
    setActionType('Resuming Stream');
    writeContract({
      address: FLOWPAY_ADDRESS,
      abi: FLOWPAY_ABI,
      functionName: 'setPaused',
      args: [streamId, false], // false = resume
    });
  };

  const handleCancel = () => {
    // Confirm đơn giản trước khi gọi contract
    if (!confirm("Are you sure you want to cancel this stream? Use this only in emergencies.")) return;
    
    setActionType('Cancelling Stream');
    writeContract({
      address: FLOWPAY_ADDRESS,
      abi: FLOWPAY_ABI,
      functionName: 'cancelStream',
      args: [streamId],
    });
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (isConfirmed || error) reset();
  };

  // UI Helpers
  const fmt = (v: bigint) => Number(formatEther(v)).toFixed(2);
  const recipientDisplay = `${stream.recipient.substring(0, 6)}...${stream.recipient.substring(38)}`;

  return (
    <>
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 mb-4 shadow-md hover:border-gray-600 transition">
        
        {/* Header: Info cơ bản */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-blue-400 font-mono font-bold">#{streamId.toString()}</span>
              <span className="text-gray-400 text-sm">to</span>
              <span className="text-white font-mono bg-gray-700 px-2 py-0.5 rounded text-sm">{recipientDisplay}</span>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Deposit: <span className="text-gray-300">{fmt(stream.depositAmount)}</span> | 
              Milestone: <span className="text-gray-300">{fmt(stream.milestoneAmount)}</span>
            </div>
          </div>

          {/* Badge Status */}
          <div>
            {isPaused && <span className="bg-yellow-600 text-white text-xs font-bold px-2 py-1 rounded">⏸ PAUSED</span>}
            {isCancelled && <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">🚫 CANCELLED</span>}
            {isCompleted && <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">✅ DONE</span>}
            {isActive && <span className="bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">⚡ RUNNING</span>}
          </div>
        </div>

        {/* Action Buttons (Chỉ hiện khi chưa kết thúc) */}
        {!isCancelled && !isCompleted && (
          <div className="flex gap-3 mt-4 pt-4 border-t border-gray-700">
            
            {/* Logic Pause/Resume */}
            {isPaused ? (
              <button 
                onClick={handleResume}
                disabled={isPending}
                className="flex-1 bg-green-900/30 hover:bg-green-900/50 text-green-400 border border-green-800 py-2 rounded-lg text-sm font-bold transition"
              >
                ▶ Resume
              </button>
            ) : (
              <button 
                onClick={handlePause}
                disabled={isPending}
                className="flex-1 bg-yellow-900/30 hover:bg-yellow-900/50 text-yellow-400 border border-yellow-800 py-2 rounded-lg text-sm font-bold transition"
              >
                ⏸ Pause
              </button>
            )}

            {/* Cancel Button */}
            <button 
              onClick={handleCancel}
              disabled={isPending}
              className="flex-1 bg-red-900/30 hover:bg-red-900/50 text-red-400 border border-red-800 py-2 rounded-lg text-sm font-bold transition"
            >
              🚫 Cancel & Refund
            </button>
          </div>
        )}
      </div>

      <TransactionModal 
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={actionType}
        hash={hash}
        isPendingWallet={isPending}
        isConfirming={isConfirming}
        isConfirmed={isConfirmed}
        error={error}
      />
    </>
  );
}