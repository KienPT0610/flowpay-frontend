"use client";
import { useAccount, useReadContracts } from "wagmi";
import { FLOWPAY_ADDRESS, FLOWPAY_ABI } from "@/constants";
import { keccak256, stringToBytes, toHex } from "viem";

// 1. Định nghĩa các Role Hash (Phải khớp 100% với Solidity)
// DEFAULT_ADMIN_ROLE luôn là 0x00...00
const ADMIN_ROLE =
  "0x0000000000000000000000000000000000000000000000000000000000000000";
const CREATOR_ROLE = keccak256(stringToBytes("CREATOR_ROLE"));
const AUDITOR_ROLE = keccak256(stringToBytes("AUDITOR_ROLE"));

export function useUserRole() {
  const { address } = useAccount();

  // 2. Gọi Multicall kiểm tra 3 role cùng lúc
  const { data: roles, isLoading } = useReadContracts({
    contracts: [
      {
        address: FLOWPAY_ADDRESS,
        abi: FLOWPAY_ABI,
        functionName: "hasRole",
        args: [ADMIN_ROLE, address || toHex(0n)],
      },
      {
        address: FLOWPAY_ADDRESS,
        abi: FLOWPAY_ABI,
        functionName: "hasRole",
        args: [CREATOR_ROLE, address || toHex(0n)],
      },
      {
        address: FLOWPAY_ADDRESS,
        abi: FLOWPAY_ABI,
        functionName: "hasRole",
        args: [AUDITOR_ROLE, address || toHex(0n)],
      },
    ],
    query: {
      enabled: !!address, // Chỉ chạy khi đã kết nối ví
      staleTime: 60000, // Cache kết quả trong 1 phút
    },
  });

  // 3. Parse kết quả trả về
  // result[0] là Admin, [1] là Creator, [2] là Auditor
  const isAdmin = (roles?.[0]?.result as boolean) || false;
  const isCreator = (roles?.[1]?.result as boolean) || false;
  const isAuditor = (roles?.[2]?.result as boolean) || false;

  return {
    isAdmin,
    isCreator,
    isAuditor,
    isLoading,
    // Helper để xác định user này có phải chỉ là employee thuần túy không
    isEmployeeOnly: !isAdmin && !isCreator && !isAuditor && !!address,
  };
}
