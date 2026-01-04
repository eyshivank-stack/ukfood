'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface DistrictData {
    name: string;
    totalShops: number;
    activeShops: number;
}

export const DistrictTable: React.FC<{ data: DistrictData[] }> = ({ data }) => {
    return (
        <div className="glass rounded-3xl overflow-hidden h-full flex flex-col">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
                <h3 className="text-lg font-semibold text-white">District Performance</h3>
                <span className="text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded-full border border-slate-700">
                    Live Data
                </span>
            </div>

            <div className="overflow-y-auto custom-scrollbar flex-1 relative">
                <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 bg-slate-950/90 backdrop-blur-sm z-10">
                        <tr>
                            <th className="px-6 py-4 font-normal text-slate-400">District</th>
                            <th className="px-6 py-4 font-normal text-slate-400 text-right">Online Shops</th>
                            <th className="px-6 py-4 font-normal text-slate-400 text-right">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {data.map((district, i) => {
                            const isActive = district.activeShops > 0;
                            const rate = district.totalShops > 0 ? (district.activeShops / district.totalShops) * 100 : 0;

                            return (
                                <motion.tr
                                    key={district.name}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="hover:bg-white/5 transition-colors"
                                >
                                    <td className="px-6 py-4 font-medium text-slate-200">{district.name}</td>
                                    <td className="px-6 py-4 text-right text-slate-300 font-mono">
                                        {district.activeShops.toLocaleString()}
                                        <span className="text-slate-500 text-xs ml-1">/ {district.totalShops}</span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <div className="h-1.5 w-16 bg-slate-800 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${rate > 80 ? 'bg-emerald-500' : rate > 50 ? 'bg-yellow-500' : 'bg-rose-500'}`}
                                                    style={{ width: `${rate}%` }}
                                                />
                                            </div>
                                        </div>
                                    </td>
                                </motion.tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
