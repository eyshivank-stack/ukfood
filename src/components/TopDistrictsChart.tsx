'use client';

import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';

interface DistrictStat {
    district: string;
    active: number;
    inactive: number;
}

export const TopDistrictsChart: React.FC<{ data: DistrictStat[] }> = ({ data }) => {
    const [filter, setFilter] = useState<'active' | 'inactive'>('active');

    // Sort and slice top 5
    // For horizontal chart, we reverse the order to show top at top
    const sortedData = [...data]
        .sort((a, b) => b[filter] - a[filter])
        .slice(0, 5);

    return (
        <div className="glass-panel rounded-2xl p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4">
                <div>
                    <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Top Districts</h3>
                    <p className="text-xs text-slate-400 mt-1">By Shop Performance</p>
                </div>
                <div className="flex bg-slate-900/80 p-1 rounded-lg border border-slate-800">
                    <button
                        onClick={() => setFilter('active')}
                        className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${filter === 'active' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        Active
                    </button>
                    <button
                        onClick={() => setFilter('inactive')}
                        className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${filter === 'inactive' ? 'bg-rose-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        Inactive
                    </button>
                </div>
            </div>

            <div className="flex-1 w-full min-h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={sortedData}
                        layout="vertical"
                        margin={{ left: 0, right: 30, bottom: 0, top: 0 }}
                        barGap={4}
                    >
                        <CartesianGrid horizontal={false} stroke="rgba(255,255,255,0.05)" />
                        <XAxis type="number" hide />
                        <YAxis
                            dataKey="district"
                            type="category"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#cbd5e1', fontSize: 11, fontWeight: 500 }}
                            width={100}
                        />
                        <Tooltip
                            cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                            contentStyle={{ backgroundColor: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                            itemStyle={{ color: '#fff', fontSize: '12px' }}
                            labelStyle={{ color: '#94a3b8', marginBottom: '4px', fontSize: '11px', textTransform: 'uppercase' }}
                        />
                        <Bar
                            dataKey={filter}
                            radius={[0, 4, 4, 0]}
                            barSize={16}
                            animationDuration={1500}
                        >
                            {sortedData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={filter === 'active' ? '#10b981' : '#f43f5e'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};
