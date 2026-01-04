'use client';

import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Cell
} from 'recharts';

interface AllocationData {
    district: string;
    allotment: number;
    sale: number;
    percentage: number;
}

export const AllocationChart: React.FC<{ data: AllocationData[] }> = ({ data }) => {
    return (
        <div className="glass rounded-3xl p-6 h-full flex flex-col">
            <div className="mb-6 flex justify-between items-end">
                <div>
                    <h3 className="text-lg font-semibold text-white">Commodity Distribution</h3>
                    <p className="text-sm text-slate-400">Monthly Allotment vs Sale (MT)</p>
                </div>
                <div className="flex gap-4 text-xs font-medium text-slate-400">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                        Allotment
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                        Sale
                    </div>
                </div>
            </div>

            <div className="flex-1 w-full min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                            dataKey="district"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#64748b', fontSize: 11 }}
                            dy={10}
                            interval={0}
                            angle={-45}
                            textAnchor="end"
                            height={60}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#64748b', fontSize: 11 }}
                            tickFormatter={(v) => `${v / 1000}k`}
                        />
                        <Tooltip
                            cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                            contentStyle={{
                                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '12px',
                                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
                            }}
                            labelStyle={{ color: '#e2e8f0', marginBottom: '8px', fontWeight: 600 }}
                            itemStyle={{ fontSize: '12px' }}
                        />
                        <Bar dataKey="allotment" radius={[4, 4, 0, 0]} barSize={8}>
                            {data.map((entry, index) => (
                                <Cell key={`cell-a-${index}`} fill="#3b82f6" />
                            ))}
                        </Bar>
                        <Bar dataKey="sale" radius={[4, 4, 0, 0]} barSize={8}>
                            {data.map((entry, index) => (
                                <Cell key={`cell-b-${index}`} fill="#22c55e" />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};
