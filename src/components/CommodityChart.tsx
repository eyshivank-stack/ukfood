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
    PieChart,
    Pie,
    Cell
} from 'recharts';

interface CommodityData {
    district: string;
    allotment: number;
    sale: number;
    percentage: number;
    balance?: number;
}

interface CommodityChartProps {
    data: CommodityData[];
    commodityName: string;
    type?: 'bar' | 'pie';
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

export const CommodityChart: React.FC<CommodityChartProps> = ({ 
    data, 
    commodityName, 
    type = 'bar' 
}) => {
    if (type === 'pie') {
        const pieData = data.slice(0, 6).map(d => ({
            name: d.district,
            value: d.sale
        }));

        return (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 h-[400px]">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">
                    {commodityName} - Top Districts (Sales)
                </h3>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : '0'}%`}
                            outerRadius={120}
                            fill="#8884d8"
                            dataKey="value"
                        >
                            {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        );
    }

    // Bar chart
    const chartData = data.slice(0, 13).map(d => ({
        district: d.district.length > 12 ? d.district.substring(0, 10) + '...' : d.district,
        'Allotment (MT)': Number(d.allotment.toFixed(2)),
        'Sale (MT)': Number(d.sale.toFixed(2)),
        'Balance (MT)': Number((d.balance || (d.allotment - d.sale)).toFixed(2))
    }));

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 h-[450px]">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">
                {commodityName} Distribution by District
            </h3>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={chartData}
                    margin={{ top: 5, right: 30, left: 20, bottom: 60 }}
                >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} vertical={false} />
                    <XAxis
                        dataKey="district"
                        angle={-45}
                        textAnchor="end"
                        height={80}
                        tick={{ fill: '#64748b', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                    />
                    <YAxis
                        tick={{ fill: '#64748b', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(value) => `${(value / 1000).toFixed(1)}k`}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(255, 255, 255, 0.98)',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                        }}
                        formatter={(value: number | undefined) => [`${(value || 0).toLocaleString()} MT`, '']}
                    />
                    <Legend />
                    <Bar 
                        name="Allotment (MT)" 
                        dataKey="Allotment (MT)" 
                        fill="#3b82f6" 
                        radius={[4, 4, 0, 0]} 
                    />
                    <Bar 
                        name="Sale (MT)" 
                        dataKey="Sale (MT)" 
                        fill="#10b981" 
                        radius={[4, 4, 0, 0]} 
                    />
                    <Bar 
                        name="Balance (MT)" 
                        dataKey="Balance (MT)" 
                        fill="#f59e0b" 
                        radius={[4, 4, 0, 0]} 
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};
