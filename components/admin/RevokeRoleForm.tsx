'use client';
import { useState, useEffect } from 'react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { isAddress, keccak256, stringToBytes } from 'viem';
import { FLOWPAY_ADDRESS, FLOWPAY_ABI } from '@/constants';

const CREATOR_ROLE = keccak256(stringToBytes("CREATOR_ROLE"));
const AUDITOR_ROLE = keccak256(stringToBytes("AUDITOR_ROLE"));

export default function RevokeRoleForm() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  
  const [targetAddress, setTargetAddress] = useState('');
  const [selectedRole, setSelectedRole] = useState(CREATOR_ROLE);

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  useEffect(() => {
    if (isConfirmed) {
      setTargetAddress('');
      alert("Role revoked successfully! 🗑️");
    }
  }, [isConfirmed]);

  const handleRevokeRole = () => {
    if (!targetAddress || !isAddress(targetAddress)) {
      alert("Invalid Wallet Address!");
      return;
    }

    // Gọi hàm revokeRole
    writeContract({
      address: FLOWPAY_ADDRESS,
      abi: FLOWPAY_ABI,
      functionName: 'revokeRole',
      args: [selectedRole, targetAddress],
    });
  };

  return (
    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 w-full max-w-lg">
      <h3 className="text-lg font-bold text-red-400 mb-4 flex items-center gap-2">
        ⛔ Revoke Permission 
      </h3>

      <div className="space-y-4">
        
        {/* 1. Chọn Role cần xóa */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Select Role to Remove</label>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setSelectedRole(CREATOR_ROLE)}
              className={`p-3 rounded-lg border text-sm font-bold transition ${
                selectedRole === CREATOR_ROLE
                  ? 'bg-red-900/50 border-red-500 text-red-200'
                  : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
              }`}
            >
              👑 CREATOR
            </button>
            <button
              onClick={() => setSelectedRole(AUDITOR_ROLE)}
              className={`p-3 rounded-lg border text-sm font-bold transition ${
                selectedRole === AUDITOR_ROLE
                  ? 'bg-red-900/50 border-red-500 text-red-200'
                  : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
              }`}
            >
              🕵️ AUDITOR
            </button>
          </div>
        </div>

        {/* 2. Nhập ví */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Target Wallet Address</label>
          <input
            type="text"
            placeholder="0x..."
            value={targetAddress}
            onChange={(e) => setTargetAddress(e.target.value)}
            className="w-full bg-gray-900 border border-gray-600 text-white p-3 rounded-lg focus:outline-none focus:border-red-500 font-mono"
          />
        </div>

        {/* 3. Nút Xóa */}
        <button
          onClick={handleRevokeRole}
          disabled={isPending || isConfirming || !targetAddress}
          className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white font-bold py-3 rounded-lg transition"
        >
          {isPending ? 'Processing...' : '🗑️ Revoke Role'}
        </button>

        {/* Error/Hash */}
        {hash && <div className="text-xs text-gray-500 truncate">Tx: {hash}</div>}
        {error && <div className="text-xs text-red-400">Error: {error.shortMessage}</div>}
      </div>
    </div>
  );
}