import { useState, useEffect } from 'react';
import { formatEther } from 'viem';

export function useStreamSalary(
  startTime: bigint,
  stopTime: bigint,
  ratePerSecond: bigint,
  withdrawn: bigint,
  isPaused: boolean, // <--- THÊM BIẾN NÀY
  pauseTime: bigint  // <--- THÊM BIẾN NÀY
) {
  const [claimable, setClaimable] = useState<string>("0");

  useEffect(() => {
    const calculate = () => {
      const now = BigInt(Math.floor(Date.now() / 1000));
      const start = BigInt(startTime);
      const stop = BigInt(stopTime);
      const pausedAt = BigInt(pauseTime);

      // --- LOGIC FIX: ĐÓNG BĂNG THỜI GIAN ---
      let currentTime = now;

      // 1. Nếu đang PAUSED: Thời gian tính tiền dừng lại ở lúc bấm nút Pause
      if (isPaused) {
        currentTime = pausedAt;
      }

      // 2. Chặn thời gian: Không được tính trước khi bắt đầu
      if (currentTime <= start) {
        setClaimable("0");
        return;
      }

      // 3. Chặn thời gian: Không được vượt quá thời gian kết thúc
      if (currentTime > stop) {
        currentTime = stop;
      }

      // 4. Tính toán
      const elapsed = currentTime - start;
      const totalEarned = elapsed * BigInt(ratePerSecond);
      
      let currentClaimable = totalEarned - BigInt(withdrawn);
      if (currentClaimable < 0n) currentClaimable = 0n;
      
      setClaimable(formatEther(currentClaimable));
    };

    // Gọi ngay lập tức 1 lần
    calculate();

    // Nếu đang PAUSED thì không cần chạy setInterval (tiết kiệm hiệu năng)
    if (isPaused) return;

    // Nếu đang chạy thì cập nhật mỗi 100ms
    const interval = setInterval(calculate, 100);

    return () => clearInterval(interval);
  }, [startTime, stopTime, ratePerSecond, withdrawn, isPaused, pauseTime]);

  return claimable;
}