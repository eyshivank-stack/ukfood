'use client';

import React from 'react';
import { Layers, ShoppingCart, Zap, AlertCircle, Activity, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatsGridProps {
    stats: any;
    totalActive: number;
    totalInactive: number;
    activityRate: string;
    totalSale: number;
}

export const StatsGrid: React.FC<StatsGridProps> = ({ stats, totalActive, totalInactive, activityRate, totalSale }) => {

    const items = [
        {
            label: "Total Cards",
            value: stats.totalcards || "...",
            icon: Layers,
            color: "text-blue-400",
            accent: "border-blue-500/30",
            trend: null
        },
        {
            label: "Today's Trans.",
            value: stats.todaytrans || "...",
            icon: ShoppingCart,
            color: "text-emerald-400",
            accent: "border-emerald-500/30",
            trend: "+12%",
            trendUp: true
        },
        {
            label: "Active Shops",
            value: totalActive || "...",
            icon: Zap,
            color: "text-amber-400",
            accent: "border-amber-500/30",
            trend: null
        },
        {
            label: "Inactive Shops",
            value: totalInactive || "...",
            icon: AlertCircle,
            color: "text-rose-400",
            accent: "border-rose-500/30",
            trend: "Offline",
            trendUp: false
        },
        {
            label: "Activity Rate",
            value: `${activityRate}%`,
            icon: Activity,
            color: "text-violet-400",
            accent: "border-violet-500/30",
            trend: null
        },
        {
            label: "Commodity Sale",
            value: totalSale.toLocaleString(),
            icon: TrendingUp,
            color: "text-cyan-400",
            accent: "border-cyan-500/30",
            trend: null
        },
    ];

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 h-full">
            {items.map((item, idx) => (
                <div
                    key={idx}
                    className={`glass-panel p-5 rounded-2xl flex flex-col justify-between hover:bg-slate-800/50 transition-all group relative overflow-hidden`}
                >
                    {/* Ambient Glow */}
                    <div className={`absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br from-white/5 to-transparent rounded-full blur-2xl group-hover:bg-white/10 transition-colors`} />

                    <div className="flex justify-between items-start z-10">
                        <div className={`text-slate-400 group-hover:text-slate-200 transition-colors`}>
                            <item.icon className="w-5 h-5" />
                        </div>
                        {item.trend && (
                            <div className={`flex items-center text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-900/50 border border-slate-700/50 ${item.trendUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {item.trend}
                            </div>
                        )}
                    </div>

                    <div className="z-10 mt-4">
                        <div className="text-3xl font-bold text-white tracking-tight tabular-nums">{item.value}</div>
                        <div className="text-xs font-medium text-slate-500 uppercase tracking-widest mt-1 group-hover:text-slate-400 transition-colors">{item.label}</div>
                    </div>

                    {/* Bottom Accent Line */}
                    <div className={`absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-${item.color.split('-')[1]}-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                </div>
            ))}
        </div>
    );
};
