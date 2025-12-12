import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'FlowPay App',
  projectId: process.env.YOUR_WALLETCONNECT_PROJECT_ID || 'YOUR_WALLETCONNECT_PROJECT_ID', 
  chains: [sepolia],
  ssr: true, // Server Side Rendering
});