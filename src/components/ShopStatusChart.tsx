'use client';

import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface ShopStatusProps {
    active: number;
    inactive: number;
}

export const ShopStatusChart: React.FC<ShopStatusProps> = ({ active, inactive }) => {
    const data = [
        { name: 'Active', value: active },
        { name: 'Inactive', value: inactive },
    ];

    const COLORS = ['#22c55e', '#f43f5e']; // Emerald-500, Rose-500

    return (
        <div className="glass rounded-3xl p-6 h-full flex flex-col items-center justify-center relative overflow-hidden">
            <h3 className="text-lg font-semibold text-white absolute top-6 left-6 z-10">Shop Status</h3>

            {/* Glow Effect */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="w-full h-[250px] mt-8">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}
                            itemStyle={{ color: '#fff' }}
                        />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/4 text-center pointer-events-none">
                <span className="text-3xl font-bold text-white">
                    {((active / (active + inactive)) * 100).toFixed(0)}%
                </span>
                <p className="text-xs text-slate-400">Operational</p>
            </div>
        </div>
    );
};
