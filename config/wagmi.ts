import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'FlowPay App',
  projectId: 'YOUR_WALLETCONNECT_PROJECT_ID', // Lấy miễn phí tại cloud.walletconnect.com (hoặc để string bất kỳ nếu chạy localhost)
  chains: [sepolia],
  ssr: true, // Server Side Rendering
});