'use client';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { MockBalanceDisplay } from './MockBalanceDisplay'; // Import component vừa tạo

export const CustomConnectBtn = () => {
  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        authenticationStatus,
        mounted,
      }) => {
        const ready = mounted && authenticationStatus !== 'loading';
        const connected =
          ready &&
          account &&
          chain &&
          (!authenticationStatus || authenticationStatus === 'authenticated');

        return (
          <div
            {...(!ready && {
              'aria-hidden': true,
              'style': {
                opacity: 0,
                pointerEvents: 'none',
                userSelect: 'none',
              },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <button onClick={openConnectModal} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl transition">
                    Connect Wallet
                  </button>
                );
              }

              if (chain.unsupported) {
                return (
                  <button onClick={openChainModal} className="bg-red-500 text-white font-bold py-2 px-4 rounded-xl">
                    Wrong Network
                  </button>
                );
              }

              return (
                <div className="flex items-center gap-3">
                  
                  {/* Nút hiển thị Mạng */}
                  <button
                    onClick={openChainModal}
                    className="hidden md:flex items-center gap-2 bg-gray-800 border border-gray-600 px-3 py-2 rounded-xl hover:bg-gray-700 transition"
                  >
                    {chain.hasIcon && (
                      <div style={{ background: chain.iconBackground, width: 24, height: 24, borderRadius: 999, overflow: 'hidden' }}>
                        {chain.iconUrl && (
                          <img alt={chain.name ?? 'Chain icon'} src={chain.iconUrl} style={{ width: 24, height: 24 }} />
                        )}
                      </div>
                    )}
                    <span className="text-white font-medium">{chain.name}</span>
                  </button>

                  {/* Nút hiển thị Address + Mock Balance */}
                  <button
                    onClick={openAccountModal}
                    className="flex items-center bg-gray-800 border border-gray-600 rounded-xl overflow-hidden hover:bg-gray-700 transition"
                  >
                    {/* Phần hiển thị số dư Mock Token (Thay thế số dư ETH) */}
                    <div className="px-3 py-2 bg-gray-900 border-r border-gray-600">
                        {/* Truyền address vào component con để fetch balance */}
                        <MockBalanceDisplay address={account.address as `0x${string}`} />
                    </div>

                    {/* Phần hiển thị tên ví / Avatar */}
                    <div className="px-3 py-2 text-white font-bold flex items-center gap-2">
                        {account.displayName}
                        {/* Nếu muốn hiện avatar của ví (Blockie) */}
                        {account.ensAvatar ? (
                            <img src={account.ensAvatar} alt="ENS Avatar" className="w-6 h-6 rounded-full" />
                        ) : null}
                    </div>
                  </button>
                </div>
              );
            })()}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
};