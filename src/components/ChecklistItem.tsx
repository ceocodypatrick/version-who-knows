import React from 'react';
import type { ChecklistItem as ChecklistItemType } from '~/types.ts';

interface ChecklistItemProps {
    item: ChecklistItemType;
    isChecked: boolean;
    onCheck: () => void;
}

export const ChecklistItem: React.FC<ChecklistItemProps> = ({ item, isChecked, onCheck }) => {
    return (
        <div className="flex items-start gap-3">
            <input
                type="checkbox"
                id={item.id}
                checked={isChecked}
                onChange={onCheck}
                className="mt-1 h-5 w-5 rounded border-zinc-600 bg-zinc-800 text-[#00ff00] focus:ring-[#00ff00] cursor-pointer"
            />
            <label htmlFor={item.id} className="flex-1 cursor-pointer">
                <span className={`font-medium transition-colors ${isChecked ? 'text-gray-500 line-through' : 'text-gray-300'}`}>
                    {item.title}
                </span>
                <p className={`text-sm transition-colors ${isChecked ? 'text-gray-600' : 'text-gray-400'}`}>
                    {item.description}
                </p>
            </label>
        </div>
    );
};
