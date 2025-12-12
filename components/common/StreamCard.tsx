"use client";
import {
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { formatEther, parseEther } from "viem";
import { FLOWPAY_ABI, FLOWPAY_ADDRESS } from "@/constants";
import { useStreamSalary } from "@/hooks/useStreamSalary";
import { useEffect, useState } from "react";
import TransactionModal from "./TransactionModel";
import { StreamData } from "@/types/StreamData.type";

export default function StreamCard({ streamId }: { streamId: bigint }) {
  const { writeContract, data: hash, error, isPending } = useWriteContract();

  // State lưu số tiền người dùng muốn rút
  const [withdrawInput, setWithdrawInput] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (isPending || hash) {
      setIsModalOpen(true);
    }
  }, [isPending, hash]);

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  // 1. Fetch dữ liệu Stream
  const { data: streamData, refetch } = useReadContract({
    address: FLOWPAY_ADDRESS,
    abi: FLOWPAY_ABI,
    functionName: "getStream",
    args: [streamId],
    query: { refetchInterval: 5000 },
  });

  const stream = streamData as StreamData;

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash });

  // Refresh lại data và reset input sau khi rút tiền thành công
  useEffect(() => {
    if (isConfirmed) {
      refetch();
      setWithdrawInput(""); // Reset input về rỗng
    }
  }, [isConfirmed, refetch]);

  // --- LOGIC HIỂN THỊ ---

  // Hook tính lương realtime
  const liveClaimable = useStreamSalary(
    stream?.startTime || 0n,
    stream?.stopTime || 0n,
    stream?.ratePerSecond || 0n,
    stream?.withdrawnAmount || 0n,
    stream?.isPaused || false, // <--- Truyền trạng thái Pause
    stream?.pauseTime || 0n // <--- Truyền thời điểm Pause
  );

  if (!stream)
    return (
      <div className="text-white animate-pulse">
        Loading Stream #{streamId.toString()}...
      </div>
    );

  // Tính toán Tiến độ (Progress Bar)
  const now = Math.floor(Date.now() / 1000);
  const start = Number(stream.startTime);
  const stop = Number(stream.stopTime);
  const duration = stop - start;
  const elapsed = now - start;
  let progress = duration > 0 ? (elapsed / duration) * 100 : 0;
  if (progress > 100) progress = 100;
  if (progress < 0) progress = 0;

  // Xử lý nút MAX
  const handleSetMax = () => {
    setWithdrawInput(liveClaimable);
  };

  // Xử lý rút tiền
  const handleWithdraw = () => {
    if (!withdrawInput || parseFloat(withdrawInput) <= 0) return;

    writeContract({
      address: FLOWPAY_ADDRESS,
      abi: FLOWPAY_ABI,
      functionName: "withdraw",
      args: [streamId, parseEther(withdrawInput)], // Sử dụng giá trị từ input
    });
  };

  // Validate Input
  const isInputValid =
    withdrawInput &&
    parseFloat(withdrawInput) > 0 &&
    parseFloat(withdrawInput) <= parseFloat(liveClaimable);

  // Helper format ngày
  const formatDate = (ts: bigint) =>
    new Date(Number(ts) * 1000).toLocaleString();

  // Map Status Enum sang Text
  const statusMap = [
    "ACTIVE",
    "MILESTONE UNLOCKED",
    "COMPLETED",
    "PAUSED",
    "CANCELLED",
  ];
  const statusColors = [
    "bg-green-500",
    "bg-purple-500",
    "bg-blue-500",
    "bg-yellow-500",
    "bg-red-500",
  ];

  return (
    <div className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden shadow-xl mb-6">
      {/* HEADER: ID & STATUS */}
      <div className="bg-gray-900/50 p-4 flex justify-between items-center border-b border-gray-700">
        <h3 className="text-gray-400 font-mono">
          STREAM #{streamId.toString()}
        </h3>
        <span
          className={`text-xs font-bold px-3 py-1 rounded-full text-white ${
            statusColors[stream.status] || "bg-gray-500"
          }`}
        >
          {
            stream.status === 3 && formatDate(stream.pauseTime) + " "
          }
          {statusMap[stream.status] || "UNKNOWN"}
        </span>
      </div>

      <div className="p-6 grid gap-6">
        {/* BIG NUMBER: LIVE SALARY */}
        <div className="text-center py-4">
          <p className="text-sm text-gray-400 mb-1 uppercase tracking-wider">
            Claimable Salary
          </p>
          <div className="text-5xl font-mono font-bold text-green-400 drop-shadow-lg">
            {Number(liveClaimable).toFixed(6)}{" "}
            <span className="text-2xl text-white">MCK</span>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-gray-400">
            <span>Start: {formatDate(stream.startTime)}</span>
            <span>{progress.toFixed(1)}%</span>
            <span>End: {formatDate(stream.stopTime)}</span>
          </div>
          <div className="h-3 w-full bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-green-400 transition-all duration-1000 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* DETAILS GRID */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center bg-gray-700/30 p-4 rounded-xl">
          <StatBox label="Total Salary" value={stream.depositAmount} />
          <StatBox
            label="Milestone Bonus"
            value={stream.milestoneAmount}
            highlight
          />
          <StatBox label="Withdrawn" value={stream.withdrawnAmount} />
          <StatBox label="Sender" value={stream.sender} isAddress />
        </div>

        {/* --- ACTION SECTION (INPUT & BUTTON) --- */}
        <div className="space-y-3 pt-4 border-t border-gray-700">
          <div className="relative">
            <label className="text-xs text-gray-400 mb-1 block">
              Enter amount to withdraw
            </label>
            <div className="relative">
              <input
                type="number"
                placeholder="0.00"
                value={withdrawInput}
                onChange={(e) => setWithdrawInput(e.target.value)}
                className="w-full bg-gray-900 border border-gray-600 rounded-xl py-3 pl-4 pr-20 text-white font-mono focus:outline-none focus:border-green-500 transition-colors"
              />

              {/* Nút MAX nhỏ gọn bên trong Input */}
              <button
                onClick={handleSetMax}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-gray-700 hover:bg-gray-600 text-green-400 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors border border-gray-600"
              >
                MAX
              </button>
            </div>
          </div>

          <button
            onClick={handleWithdraw}
            // Disable nếu: Đang xử lý HOẶC Input không hợp lệ HOẶC Lớn hơn số dư
            disabled={isPending || !isInputValid}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all active:scale-95 shadow-lg shadow-green-900/20"
          >
            {isPending
              ? "Processing Withdrawal..."
              : isConfirming
              ? "Waiting Confirmation..."
              : `💰 Withdraw ${withdrawInput ? withdrawInput : "Funds"}`}
          </button>
        </div>

        <TransactionModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title="Creating Payment Stream"
          hash={hash}
          isPendingWallet={isPending} // Đang chờ ký
          isConfirming={isConfirming} // Đang chờ đào
          isConfirmed={isConfirmed} // Thành công
          error={error}
        />
      </div>
    </div>
  );
}

interface StatBoxProps {
  label: string;
  value: string | bigint;
  isAddress?: boolean;
  highlight?: boolean;
}

// Component con hiển thị chỉ số phụ
const StatBox = ({
  label,
  value,
  isAddress = false,
  highlight = false,
}: StatBoxProps) => (
  <div className="p-2">
    <p className="text-xs text-gray-500 mb-1">{label}</p>
    <p
      className={`font-mono font-medium truncate ${
        highlight ? "text-yellow-400" : "text-white"
      }`}
    >
      {isAddress
        ? `${String(value).substring(0, 6)}...${String(value).substring(
            String(value).length - 4
          )}`
        : formatEther(value as bigint)}
    </p>
  </div>
);
