'use client';
import { useReadContract } from 'wagmi';
import { formatEther } from 'viem';
import { MOCK_TOKEN_ADDRESS, ERC20_ABI } from '@/constants';

export const MockBalanceDisplay = ({ address }: { address: `0x${string}` }) => {
  // Đọc số dư từ Contract Mock Token
  const { data: balance, isLoading } = useReadContract({
    address: MOCK_TOKEN_ADDRESS,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [address],
    query: { refetchInterval: 5000 } // Tự cập nhật mỗi 5s
  });

  // Read name currency
  const { data: name } = useReadContract({
    address: MOCK_TOKEN_ADDRESS,
    abi: ERC20_ABI,
    functionName: 'name',
  });

  const { data: symbol } = useReadContract({
    address: MOCK_TOKEN_ADDRESS,
    abi: ERC20_ABI,
    functionName: 'symbol',
  });

  if (isLoading) return <span className="animate-pulse">...</span>;

  // Format số dư: Ví dụ 100.0 MCK
  const formatted = balance ? Number(formatEther(balance as bigint)).toFixed(2) : "0";

  return <span className="text-yellow-400 font-bold">{formatted} {symbol}</span>;
};