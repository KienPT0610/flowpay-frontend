'use client';
import { useEffect, useState } from 'react';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  // Các trạng thái từ Wagmi hooks
  hash?: string;
  isPendingWallet: boolean; // Đang chờ user bấm Confirm trên ví
  isConfirming: boolean;    // Đang chờ blockchain đào (Mining)
  isConfirmed: boolean;     // Đã thành công
  error: any;               // Lỗi nếu có
}

export default function TransactionModal({
  isOpen,
  onClose,
  title = "Processing Transaction",
  hash,
  isPendingWallet,
  isConfirming,
  isConfirmed,
  error
}: TransactionModalProps) {
  
  if (!isOpen) return null;

  // Helper: Link Etherscan
  const explorerUrl = hash ? `https://sepolia.etherscan.io/tx/${hash}` : '#';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
        
        {/* Header */}
        <div className="bg-gray-900 px-6 py-4 border-b border-gray-700 flex justify-between items-center">
          <h3 className="font-bold text-white text-lg">{title}</h3>
          {!isPendingWallet && !isConfirming && (
            <button onClick={onClose} className="text-gray-400 hover:text-white transition">
              ✕
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">

          {/* STEP 1: Ký Ví */}
          <StepItem 
            status={error ? 'error' : isPendingWallet ? 'loading' : 'done'} 
            label="1. Xác thực ví (Sign Wallet)" 
            desc="Vui lòng xác nhận giao dịch trong MetaMask."
          />

          {/* STEP 2: Blockchain Xử lý */}
          <StepItem 
            status={
              error ? 'idle' : 
              isPendingWallet ? 'idle' : 
              isConfirming ? 'loading' : 
              isConfirmed ? 'done' : 'idle' // Nếu đã có hash nhưng chưa confirmed thì là loading hoặc done
            }
            // Logic hiển thị trạng thái mining khi đã qua bước ký
            overrideStatus={hash && !isConfirmed && !error ? 'loading' : undefined}
            label="2. Blockchain xử lý (Mining)" 
            desc="Đang chờ mạng lưới xác nhận Block..."
          />

          {/* STEP 3: Hoàn tất */}
          <StepItem 
            status={isConfirmed ? 'done' : 'idle'} 
            label="3. Hoàn tất!" 
            desc="Giao dịch đã được ghi nhận thành công."
            isFinal
          />

          {/* ERROR DISPLAY */}
          {error && (
            <div className="bg-red-900/20 border border-red-800 p-3 rounded-lg">
              <p className="text-red-400 text-sm font-bold">Transaction Failed</p>
              <p className="text-red-300 text-xs mt-1 break-words">
                {error.shortMessage || error.message || "User rejected or unknown error."}
              </p>
            </div>
          )}

          {/* HASH & BUTTONS */}
          {hash && (
            <div className="pt-2">
              <p className="text-gray-500 text-xs mb-2 text-center">Transaction Hash</p>
              <div className="bg-gray-900 p-2 rounded text-blue-400 text-xs font-mono text-center truncate mb-4">
                {hash}
              </div>
              
              <div className="flex gap-3">
                <a 
                  href={explorerUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-center py-2 rounded-lg text-sm font-bold transition"
                >
                  🔍 View on Etherscan
                </a>
                {isConfirmed && (
                  <button 
                    onClick={onClose}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-bold transition"
                  >
                    Done
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Sub-component: Hiển thị từng bước (Step)
function StepItem({ status, overrideStatus, label, desc, isFinal }: any) {
  const currentStatus = overrideStatus || status;

  let icon;
  let textColor = 'text-gray-500';
  let lineColor = 'bg-gray-700';

  if (currentStatus === 'loading') {
    icon = <Spinner />;
    textColor = 'text-blue-400';
    lineColor = 'bg-blue-500';
  } else if (currentStatus === 'done') {
    icon = <CheckIcon />;
    textColor = 'text-green-400';
    lineColor = 'bg-green-500';
  } else if (currentStatus === 'error') {
    icon = <ErrorIcon />;
    textColor = 'text-red-400';
  } else {
    // Idle
    icon = <div className="w-6 h-6 rounded-full border-2 border-gray-600"></div>;
  }

  return (
    <div className="relative flex gap-4">
      {/* Line nối */}
      {!isFinal && (
        <div className={`absolute left-[11px] top-8 bottom-[-16px] w-[2px] ${currentStatus === 'done' ? 'bg-green-500' : 'bg-gray-700'}`}></div>
      )}
      
      {/* Icon */}
      <div className="flex-shrink-0 mt-1 z-10 bg-gray-800">
        {icon}
      </div>

      {/* Text */}
      <div>
        <h4 className={`text-sm font-bold ${textColor}`}>{label}</h4>
        {currentStatus === 'loading' && (
          <p className="text-xs text-gray-400 mt-1 animate-pulse">{desc}</p>
        )}
      </div>
    </div>
  );
}

// Icons (SVG inline để không cần cài thư viện)
const Spinner = () => (
  <svg className="animate-spin h-6 w-6 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

const CheckIcon = () => (
  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
  </div>
);

const ErrorIcon = () => (
  <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center">
    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
  </div>
);