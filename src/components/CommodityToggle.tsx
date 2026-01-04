'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { COMMODITIES } from '@/lib/constants';

interface CommodityToggleProps {
    selected: string;
    onSelect: (code: string) => void;
}

export const CommodityToggle: React.FC<CommodityToggleProps> = ({ selected, onSelect }) => {
    const mainCommodities = [
        { code: COMMODITIES.RICE.code, name: COMMODITIES.RICE.name },
        { code: COMMODITIES.WHEAT.code, name: COMMODITIES.WHEAT.name },
        { code: COMMODITIES.FRICE.code, name: COMMODITIES.FRICE.name }
    ];

    return (
        <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
            {mainCommodities.map((commodity) => (
                <button
                    key={commodity.code}
                    onClick={() => onSelect(commodity.code)}
                    className={`relative px-4 py-2 text-sm font-medium rounded-md transition-all ${
                        selected === commodity.code
                            ? 'text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                >
                    {selected === commodity.code && (
                        <motion.div
                            layoutId="activeTab"
                            className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-md"
                            transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                        />
                    )}
                    <span className="relative z-10">{commodity.name}</span>
                </button>
            ))}
        </div>
    );
};
