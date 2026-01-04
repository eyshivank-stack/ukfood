'use client';

import React, { useEffect, useState } from 'react';
import { StatsGrid } from '@/components/StatsGrid';
import { DistrictTable } from '@/components/DistrictTable';
import { AllocationChart } from '@/components/AllocationChart';
import { ShopStatusChart } from '@/components/ShopStatusChart';
import { TopDistrictsChart } from '@/components/TopDistrictsChart';
import { RefreshCw, LayoutDashboard, Filter, ChevronDown, Calendar, Search } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);

  // State for data
  const [stats, setStats] = useState<any>({});
  const [districts, setDistricts] = useState<any[]>([]);
  const [allocation, setAllocation] = useState<any[]>([]);
  const [activeShops, setActiveShops] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, districtsRes, allocRes, shopsRes] = await Promise.all([
        fetch('/api/stats').then(r => r.json()),
        fetch('/api/districts').then(r => r.json()),
        fetch('/api/allocations?code=98').then(r => r.json()),
        fetch('/api/active-shops').then(r => r.json())
      ]);

      setStats(statsRes.raw || {});
      setDistricts(districtsRes);
      setAllocation(allocRes.data || []);
      setActiveShops(shopsRes);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const totalActive = activeShops.reduce((acc, curr) => acc + (curr.active || 0), 0);
  const totalInactive = activeShops.reduce((acc, curr) => acc + (curr.inactive || 0), 0);
  const activityRate = totalActive > 0 ? ((totalActive / (totalActive + totalInactive)) * 100).toFixed(1) : '0';
  const totalSale = allocation.reduce((a, b) => a + (b.sale || 0), 0);

  // Bento Grid Animation Stagger
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30">

      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/5 rounded-full blur-[150px]" />
      </div>

      {/* Sticky Premium Header */}
      <header className="sticky top-0 z-50 glass-panel border-b border-white/5 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo Area */}
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg shadow-blue-500/20">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white leading-none">ePOS <span className="text-slate-400 font-medium">Command</span></h1>
              <p className="text-[10px] text-emerald-400 font-mono tracking-widest uppercase mt-1 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-glow"></span>
                System Online
              </p>
            </div>
          </div>

          {/* Center: Search/Filters (Visual Only) */}
          <div className="hidden md:flex items-center gap-3 bg-slate-900/50 p-1.5 rounded-lg border border-slate-800/50">
            <button className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800/50 rounded-md transition-colors">
              <Filter className="w-3.5 h-3.5" />
              All Districts
              <ChevronDown className="w-3 h-3 opacity-50" />
            </button>
            <div className="w-px h-4 bg-slate-800"></div>
            <button className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800/50 rounded-md transition-colors">
              <Calendar className="w-3.5 h-3.5" />
              This Month
              <ChevronDown className="w-3 h-3 opacity-50" />
            </button>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3">
            <div className="hidden lg:block text-right mr-2">
              <div className="text-xs text-slate-400 font-medium">Last Updated</div>
              <div className="text-xs text-white font-mono">{new Date().toLocaleTimeString()}</div>
            </div>
            <button
              onClick={() => fetchData()}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-slate-700 transition-all active:scale-95"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-400' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto p-6 relative z-10">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-6 gap-6"
        >

          {/* Section: KPI Grid (3x2) - Spans 2 rows, 3 cols */}
          <div className="lg:col-span-3 lg:row-span-2 min-h-[320px]">
            <StatsGrid
              stats={stats}
              totalActive={totalActive}
              totalInactive={totalInactive}
              activityRate={activityRate}
              totalSale={totalSale}
            />
          </div>

          {/* Section: Top Districts - Spans 2 rows, 1 col */}
          <div className="lg:col-span-1 lg:row-span-2 min-h-[320px]">
            <TopDistrictsChart data={activeShops.map(s => ({ district: s.district, active: s.active, inactive: s.inactive }))} />
          </div>

          {/* Section: Shop Status Donut - Spans 2 rows, 1 col */}
          <div className="lg:col-span-1 lg:row-span-2 min-h-[300px]">
            <ShopStatusChart active={totalActive} inactive={totalInactive} />
          </div>

          {/* Section: Allocation Bar Chart - Spans 2 rows, 3 cols */}
          <div className="lg:col-span-3 lg:row-span-2 min-h-[300px]">
            <AllocationChart data={allocation} />
          </div>

          {/* Section: Detailed Table - Spans 2 rows, 4 cols */}
          <div className="lg:col-span-4 lg:row-span-2 min-h-[400px]">
            <DistrictTable data={districts} />
          </div>

        </motion.div>
      </main>

    </div>
  );
}