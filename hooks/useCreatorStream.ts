import { useReadContract, useReadContracts, useAccount } from "wagmi";
import { FLOWPAY_ADDRESS, FLOWPAY_ABI } from "@/constants";

export function useCreatorStreams() {
  const { address } = useAccount();

  // 1. Lấy tổng số lượng Stream
  const { data: totalStreamsData } = useReadContract({
    address: FLOWPAY_ADDRESS,
    abi: FLOWPAY_ABI,
    functionName: "getTotalStreams", // Hoặc 'nextStreamId' tùy contract của bạn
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
      refetchInterval: 5000, // Cập nhật nhanh hơn chút cho Creator
    },
  });

  // 3. Lọc Stream do mình tạo (Sender)
  const myCreatedStreams: bigint[] = [];

  if (streamsData && address) {
    streamsData.forEach((result, index) => {
      if (result.status !== "success") return;

      const stream = result.result as any;
      // Kiểm tra người gửi có phải là mình không
      if (stream && stream.sender.toLowerCase() === address.toLowerCase()) {
        myCreatedStreams.push(potentialIds[index]);
      }
    });
  }

  // Đảo ngược để thấy cái mới tạo lên đầu
  return { creatorStreamIds: myCreatedStreams.reverse(), isLoading };
}
