export interface StreamData {
  sender: string;
  recipient: string;
  depositAmount: bigint;
  milestoneAmount: bigint;
  startTime: bigint;
  stopTime: bigint;
  pauseTime: bigint;
  ratePerSecond: bigint;
  withdrawnAmount: bigint;
  remainingBalance: bigint;
  isMilestoneReleased: boolean;
  isPaused: boolean;
  status: number; 
}