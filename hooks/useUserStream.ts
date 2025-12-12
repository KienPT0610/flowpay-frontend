import { useReadContract, useReadContracts, useAccount } from "wagmi";
import { FLOWPAY_ADDRESS, FLOWPAY_ABI } from "@/constants";
import { StreamData } from "@/types/StreamData.type";

// Định nghĩa kiểu dữ liệu trả về rút gọn để Filter
export interface StreamMeta {
  id: bigint;
  status: number; // 0: Active, 2: Completed, etc.
  depositAmount: bigint;
}

export function useUserStreams() {
  const { address } = useAccount();

  // 1. Lấy tổng số lượng Stream
  const { data: totalStreamsData } = useReadContract({
    address: FLOWPAY_ADDRESS,
    abi: FLOWPAY_ABI,
    functionName: "getTotalStreams",
    query: { enabled: !!address },
  });

  const maxScan = totalStreamsData ? Number(totalStreamsData) : 0;
  const potentialIds = Array.from({ length: maxScan }, (_, i) => BigInt(i + 1));

  // 2. Multicall
  const { data: streamsData, isLoading } = useReadContracts({
    contracts: potentialIds.map((id) => ({
      address: FLOWPAY_ADDRESS,
      abi: FLOWPAY_ABI,
      functionName: "getStream",
      args: [id],
    })),
    query: {
      enabled: !!address && maxScan > 0,
      refetchInterval: 10000,
    },
  });

  // 3. Lọc và lấy Metadata
  const myStreams: StreamMeta[] = [];

  if (streamsData && address) {
    streamsData.forEach((result, index) => {
      if (result.status !== "success") return;

      const stream = result.result as string & StreamData;
      // Kiểm tra người nhận có phải là mình không (Case insensitive)
      if (stream && stream.recipient.toLowerCase() === address.toLowerCase()) {
        myStreams.push({
          id: potentialIds[index],
          status: stream.status,
          depositAmount: stream.depositAmount,
        });
      }
    });
  }

  // Trả về mảng đã đảo ngược (Mới nhất lên đầu)
  return { myStreams: myStreams.reverse(), isLoading };
}
