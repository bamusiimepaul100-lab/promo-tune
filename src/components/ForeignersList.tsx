import React from "react";
import ForeignerCard from "../components/ForeignerCard";
import { ChatForeignerContent, ForeignerProfile } from "../types";

interface ForeignersListProps {
  items: ChatForeignerContent[];
  onSelect: (foreigner: ForeignerProfile) => void;
}

const ForeignersList: React.FC<ForeignersListProps> = ({ items, onSelect }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
      {items.map(item => (
        <ForeignerCard
          key={item.id}
          foreigner={item.foreigner}
          reward={item.reward}
          onSelect={() => onSelect(item.foreigner)}
        />
      ))}
    </div>
  );
};

export default ForeignersList;
