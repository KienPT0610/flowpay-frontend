'use client';
import { useEffect, useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt, useAccount, useReadContract } from 'wagmi';
import { parseEther } from 'viem';
import { FLOWPAY_ADDRESS, FLOWPAY_ABI, MOCK_TOKEN_ADDRESS, ERC20_ABI } from '@/constants';
import TransactionModal from './common/TransactionModel';

export default function CreateStreamForm() {
  const { address } = useAccount();
  const { writeContract, data: hash, error, isPending, reset } = useWriteContract();

  // State cho Form
  const [recipient, setRecipient] = useState('');
  const [deposit, setDeposit] = useState('');
  const [milestone, setMilestone] = useState('');
  const [duration, setDuration] = useState(''); 
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- LOGIC TÍNH TOÁN & KIỂM TRA ALLOWANCE ---
  
  // 1. Tính tổng tiền cần thiết
  const depositAmount = deposit ? parseEther(deposit) : 0n;
  const milestoneAmount = milestone ? parseEther(milestone) : 0n;
  const totalRequired = depositAmount + milestoneAmount;

  // 2. Đọc Allowance từ Blockchain (FlowPay được phép tiêu bao nhiêu tiền của User)
  const { data: currentAllowance, refetch: refetchAllowance } = useReadContract({
    address: MOCK_TOKEN_ADDRESS,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: [address!, FLOWPAY_ADDRESS], // Check: Owner là mình, Spender là FlowPay
    query: {
      enabled: !!address,
      refetchInterval: 3000, // Cập nhật mỗi 3s để bắt trạng thái sau khi approve xong
    }
  });

  // 3. So sánh: Đã đủ tiền Approve chưa?
  // Nếu (Allowance hiện tại >= Tổng cần thiết) và (Tổng cần thiết > 0) -> Đã OK
  const isAllowanceSufficient = (currentAllowance as bigint || 0n) >= totalRequired && totalRequired > 0n;

  // --- HANDLE TRANSACTIONS ---

  useEffect(() => {
    if (isPending || hash) {
      setIsModalOpen(true);
    }
  }, [isPending, hash]);

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  // Khi Transaction thành công (Approve hoặc Create), ta refetch lại allowance
  useEffect(() => {
    if (isConfirmed) {
      refetchAllowance();
    }
  }, [isConfirmed, refetchAllowance]);

  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (isConfirmed || error) {
      reset();
    }
  };

  const handleApprove = () => {
    if (totalRequired <= 0n) return;
    
    writeContract({
      address: MOCK_TOKEN_ADDRESS,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [FLOWPAY_ADDRESS, totalRequired],
    });
  };

  const handleCreateStream = () => {
    // check valid inputs
    if (!recipient || depositAmount <= 0n || !duration) return;

    const now = Math.floor(Date.now() / 1000);
    const startTime = BigInt(now + 60); 
    const stopTime = startTime + BigInt(duration);

    const params = {
      recipient: recipient as `0x${string}`,
      depositAmount: depositAmount,
      milestoneAmount: milestoneAmount,
      startTime: startTime,
      stopTime: stopTime,
    };

    writeContract({
      address: FLOWPAY_ADDRESS,
      abi: FLOWPAY_ABI,
      functionName: 'createStream',
      args: [params],
      gas: 1000000n,
    });
  };

  return (
    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 w-full max-w-md mx-auto mt-10">
      <h2 className="text-2xl font-bold text-white mb-6">🚀 Create New Stream</h2>

      <div className="space-y-4">
        
        {/* Input Recipient */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Recipient Address</label>
          <input
            type="text"
            placeholder="0x..."
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="w-full bg-gray-700 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Input Amounts */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Deposit (Token)</label>
            <input
              type="number"
              placeholder="1000"
              value={deposit}
              onChange={(e) => setDeposit(e.target.value)}
              className="w-full bg-gray-700 text-white p-3 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Milestone (Token)</label>
            <input
              type="number"
              placeholder="500"
              value={milestone}
              onChange={(e) => setMilestone(e.target.value)}
              className="w-full bg-gray-700 text-white p-3 rounded-lg"
            />
          </div>
        </div>

        {/* Input Duration */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Duration (Seconds)</label>
          <input
            type="number"
            placeholder="e.g. 3600 (1 hour)"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="w-full bg-gray-700 text-white p-3 rounded-lg"
          />
        </div>

        {/* Buttons Action Logic */}
        <div className="pt-4 flex gap-4">
          
          {/* Nút Approve */}
          <button
            onClick={handleApprove}
            // Disable nếu: Đã đủ allowance HOẶC đang pending HOẶC chưa nhập tiền
            disabled={isAllowanceSufficient || isPending || totalRequired <= 0n}
            className={`flex-1 font-bold py-3 rounded-lg transition disabled:opacity-50 ${
                isAllowanceSufficient 
                ? 'bg-green-800 text-gray-300 cursor-not-allowed' // Style khi đã approve xong
                : 'bg-yellow-600 hover:bg-yellow-700 text-white' // Style khi cần approve
            }`}
          >
            {isAllowanceSufficient ? '1. Approved ✅' : '1. Approve'}
          </button>
          
          {/* Nút Create Stream */}
          <button
            onClick={handleCreateStream}
            // Disable nếu: Chưa đủ allowance HOẶC đang pending
            disabled={!isAllowanceSufficient || isPending}
            className={`flex-1 font-bold py-3 rounded-lg transition disabled:opacity-50 ${
                !isAllowanceSufficient
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed' // Xám nếu chưa approve
                : 'bg-green-600 hover:bg-green-700 text-white' // Xanh nếu sẵn sàng
            }`}
          >
            {isPending ? 'Processing...' : '2. Create Stream'}
          </button>
        </div>

        <TransactionModal 
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={isAllowanceSufficient && !isConfirmed ? "Creating Stream..." : "Approving Token..."}
          hash={hash}
          isPendingWallet={isPending}
          isConfirming={isConfirming}
          isConfirmed={isConfirmed}
          error={error}
        />

      </div>
    </div>
  );
}