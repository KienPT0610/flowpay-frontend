import { useReadContract, useReadContracts, useAccount } from "wagmi";
import { FLOWPAY_ADDRESS, FLOWPAY_ABI } from "@/constants";
import { StreamData } from "@/types/StreamData.type";

export function useAuditorStreams() {
  const { address } = useAccount();

  // 1. Lấy tổng số lượng Stream (Dựa trên biến public nextStreamId trong contract)
  const { data: totalStream } = useReadContract({
    address: FLOWPAY_ADDRESS,
    abi: FLOWPAY_ABI,
    functionName: "getTotalStreams", // Tên biến public trong contract (check lại ABI)
    query: { enabled: !!address },
  });

  // Chuyển đổi BigInt sang Number để tạo mảng loop
  // Lưu ý: nextStreamId bắt đầu từ 1 và tăng dần, nên stream cuối cùng là nextStreamId - 1
  const maxId = totalStream ? Number(totalStream) - 1 : 0;

  // Tạo mảng ID từ 1 đến maxId: [1, 2, 3...]
  const potentialIds = Array.from({ length: maxId }, (_, i) => BigInt(i + 1));

  // 2. Multicall: Gọi hàng loạt hàm `getStream(id)`
  const { data: streamsData, isLoading } = useReadContracts({
    contracts: potentialIds.map((id) => ({
      address: FLOWPAY_ADDRESS as `0x${string}`,
      abi: FLOWPAY_ABI,
      functionName: "getStream",
      args: [id],
    })),
    query: {
      enabled: !!address && maxId > 0,
      refetchInterval: 10000,
    },
  });

  // 3. Lọc ra các Stream cần Auditor xử lý
  const pendingStreamIds: bigint[] = []; // Stream chưa Release (Cần làm việc)
  const historyStreamIds: bigint[] = []; // Stream đã Release hoặc Cancel (Lịch sử)

  if (streamsData) {
    streamsData.forEach((result, index) => {
      // Chỉ xử lý khi call thành công
      if (result.status !== "success") return;

      const stream = result.result as string & StreamData;
      const currentId = potentialIds[index];

      // Logic lọc:
      // Điều kiện 1: Phải có Milestone (milestoneAmount > 0)
      if (stream && stream.milestoneAmount > 0n) {
        // Kiểm tra trạng thái Release
        if (!stream.isMilestoneReleased && stream.status !== 4) {
          // 4 là Cancelled
          // Chưa release và chưa cancel -> Cần duyệt
          pendingStreamIds.push(currentId);
        } else {
          // Đã release hoặc đã cancel -> Lịch sử
          historyStreamIds.push(currentId);
        }
      }
    });
  }

  // Sắp xếp ID giảm dần (Mới nhất lên đầu)
  return {
    pendingStreamIds: pendingStreamIds.reverse(),
    historyStreamIds: historyStreamIds.reverse(),
    isLoading,
  };
}
