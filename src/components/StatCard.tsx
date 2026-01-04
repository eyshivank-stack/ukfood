'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: string;
    trendUp?: boolean;
    className?: string; // Allow custom classes for bento sizing
    gradient?: string; // Optional custom gradient text
}

export const StatCard: React.FC<StatCardProps> = ({
    title,
    value,
    icon: Icon,
    trend,
    trendUp,
    className,
    gradient = "from-white to-slate-400"
}) => {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.3 }}
            className={cn(
                "glass p-6 rounded-3xl relative overflow-hidden group flex flex-col justify-between h-full min-h-[160px]",
                className
            )}
        >
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-white/10 transition-colors" />

            <div className="flex justify-between items-start relative z-10">
                <div className="p-3 bg-white/5 rounded-2xl border border-white/5 group-hover:bg-white/10 transition-colors">
                    <Icon className="w-6 h-6 text-slate-200" />
                </div>
                {trend && (
                    <div className={cn(
                        "px-3 py-1 rounded-full text-xs font-medium border",
                        trendUp
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    )}>
                        {trend}
                    </div>
                )}
            </div>

            <div className="relative z-10 mt-4">
                <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">{title}</h3>
                <div className={cn("text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-br", gradient)}>
                    {value}
                </div>
            </div>
        </motion.div>
    );
};
