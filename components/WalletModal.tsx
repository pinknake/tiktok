
import React, { useState } from 'react';
import { api } from '../services/api';
import { Video } from '../types';

interface WalletModalProps {
  onClose: () => void;
  targetVideo?: Video;
}

const WalletModal: React.FC<WalletModalProps> = ({ onClose, targetVideo }) => {
  const [balance, setBalance] = useState(api.getCurrentUser().walletBalance);
  const [loading, setLoading] = useState(false);

  const gifts = [
    { id: 'rose', name: 'Rose', price: 1, icon: '🌹' },
    { id: 'heart', name: 'Finger Heart', price: 5, icon: '🫰' },
    { id: 'perfume', name: 'Perfume', price: 20, icon: '🧴' },
    { id: 'yacht', name: 'Yacht', price: 500, icon: '🛥️' },
  ];

  const handleGift = async (price: number, name: string) => {
    if (balance < price) {
      alert("Insufficient balance! Please top up.");
      return;
    }

    setLoading(true);
    const success = await api.donate(price, targetVideo?.userId || 'system');
    if (success) {
      setBalance(balance - price);
      alert(`Sent a ${name} to @${targetVideo?.username || 'user'}!`);
      if (targetVideo) onClose();
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[110] bg-black bg-opacity-70 flex items-center justify-center p-6">
      <div className="bg-neutral-900 rounded-3xl w-full max-w-sm overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b border-white/5 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold">Wallet</h2>
            <div className="flex items-center space-x-1 mt-1">
              <i className="fas fa-coins text-yellow-400"></i>
              <span className="text-lg font-bold">{balance}</span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-white/5 rounded-full">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="p-6">
          <h3 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">
            {targetVideo ? `Gift @${targetVideo.username}` : 'Top Up Balance'}
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            {gifts.map((gift) => (
              <button
                key={gift.id}
                onClick={() => handleGift(gift.price, gift.name)}
                disabled={loading}
                className="bg-white/5 p-4 rounded-2xl flex flex-col items-center border border-transparent hover:border-red-500/50 transition-all active:scale-95"
              >
                <span className="text-3xl mb-2">{gift.icon}</span>
                <span className="text-sm font-bold">{gift.name}</span>
                <div className="flex items-center space-x-1 mt-1">
                  <i className="fas fa-coins text-[10px] text-yellow-400"></i>
                  <span className="text-xs text-yellow-400 font-bold">{gift.price}</span>
                </div>
              </button>
            ))}
          </div>

          {!targetVideo && (
            <button className="w-full mt-6 bg-red-500 py-3 rounded-xl font-bold active:bg-red-600">
              Buy More Coins
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default WalletModal;
