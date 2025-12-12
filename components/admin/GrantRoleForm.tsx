'use client';
import { useState, useEffect } from 'react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { isAddress, keccak256, stringToBytes } from 'viem';
import { FLOWPAY_ADDRESS, FLOWPAY_ABI } from '@/constants';

// 1. Tính toán Role Hash (Giống hệt trong Smart Contract)
const CREATOR_ROLE = keccak256(stringToBytes("CREATOR_ROLE"));
const AUDITOR_ROLE = keccak256(stringToBytes("AUDITOR_ROLE"));

export default function GrantRoleForm() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  
  // State
  const [targetAddress, setTargetAddress] = useState('');
  const [selectedRole, setSelectedRole] = useState(CREATOR_ROLE);

  // Theo dõi Transaction
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  // Reset form khi thành công
  useEffect(() => {
    if (isConfirmed) {
      setTargetAddress('');
      alert("Role granted successfully! 🎉");
    }
  }, [isConfirmed]);

  const handleGrantRole = () => {
    // Validate đầu vào
    if (!targetAddress) return;
    if (!isAddress(targetAddress)) {
      alert("Invalid Wallet Address!");
      return;
    }

    // Gọi Contract
    writeContract({
      address: FLOWPAY_ADDRESS,
      abi: FLOWPAY_ABI,
      functionName: 'grantRole',
      args: [selectedRole, targetAddress],
    });
  };

  return (
    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 w-full max-w-lg">
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        🔑 Grant Permission
      </h3>

      <div className="space-y-4">
        
        {/* 1. Chọn Role */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Select Role</label>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setSelectedRole(CREATOR_ROLE)}
              className={`p-3 rounded-lg border text-sm font-bold transition ${
                selectedRole === CREATOR_ROLE
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
              }`}
            >
              👑 CREATOR
            </button>
            <button
              onClick={() => setSelectedRole(AUDITOR_ROLE)}
              className={`p-3 rounded-lg border text-sm font-bold transition ${
                selectedRole === AUDITOR_ROLE
                  ? 'bg-purple-600 border-purple-500 text-white'
                  : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
              }`}
            >
              🕵️ AUDITOR
            </button>
          </div>
        </div>

        {/* 2. Nhập địa chỉ ví */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Target Wallet Address</label>
          <input
            type="text"
            placeholder="0x..."
            value={targetAddress}
            onChange={(e) => setTargetAddress(e.target.value)}
            className="w-full bg-gray-900 border border-gray-600 text-white p-3 rounded-lg focus:outline-none focus:border-blue-500 font-mono"
          />
        </div>

        {/* 3. Nút hành động */}
        <button
          onClick={handleGrantRole}
          disabled={isPending || isConfirming || !targetAddress}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition mt-2"
        >
          {isPending 
            ? 'Check Wallet...' 
            : isConfirming 
              ? 'Granting Role...' 
              : '✅ Grant Role'
          }
        </button>

        {/* 4. Thông báo trạng thái */}
        {hash && (
          <div className="text-xs text-blue-400 mt-2 p-2 bg-blue-900/20 rounded border border-blue-900 break-all">
            Tx Hash: {hash}
          </div>
        )}
        {error && (
          <div className="text-xs text-red-400 mt-2">
            Error: {error.shortMessage || error.message}
          </div>
        )}
      </div>
    </div>
  );
}