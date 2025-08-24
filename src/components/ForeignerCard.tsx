import React from "react";
import { ForeignerProfile } from "../types";

interface ForeignerCardProps {
  foreigner: ForeignerProfile;
  reward: number;
  onSelect: () => void;
}

const ForeignerCard: React.FC<ForeignerCardProps> = ({ foreigner, reward, onSelect }) => {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-5 border border-gray-200 dark:border-gray-800 flex flex-col items-center text-center hover:scale-105 transition-transform cursor-pointer" onClick={onSelect}>
      <img
        src={foreigner.avatarUrl}
        alt={foreigner.name}
        className="w-20 h-20 rounded-full object-cover mb-3 border-4 border-blue-500"
      />
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{foreigner.name}</h3>
      <p className="text-sm text-blue-500 font-semibold mb-1">{foreigner.country}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{foreigner.description}</p>
      <div className="flex items-center justify-center gap-2 mt-2">
        <span className="text-yellow-500 font-bold text-base">+{reward}</span>
        <span className="text-xs text-gray-600 dark:text-gray-300">coins</span>
      </div>
      <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700">Chat Now</button>
    </div>
  );
};

export default ForeignerCard;
