
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Lead, User, LeadStatus, ServiceProvider } from '../types';

interface DashboardProps {
  leads: Lead[];
  users: User[];
  providers: ServiceProvider[];
}

const Dashboard: React.FC<DashboardProps> = ({ leads, users, providers }) => {
  const stats = {
    totalLeads: leads.length,
    newLeads: leads.filter(l => l.status === LeadStatus.NEW).length,
    activeProviders: providers.filter(p => p.status === 'ACTIVE').length,
    totalBalance: providers.reduce((acc, p) => acc + p.balance, 0),
    avgBalance: providers.length > 0 ? (providers.reduce((acc, p) => acc + p.balance, 0) / providers.length).toFixed(2) : 0
  };

  const chartData = [
    { name: 'Mon', count: 12 },
    { name: 'Tue', count: 18 },
    { name: 'Wed', count: 15 },
    { name: 'Thu', count: 22 },
    { name: 'Fri', count: 30 },
  ];

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard title="Total Volume" value={stats.totalLeads} color="saffron" trend="+15% Imperial Growth" />
        <StatCard title="Partner Nodes" value={stats.activeProviders} color="gold" trend="Operational" />
        <StatCard title="System Liquidity" value={`₹${stats.totalBalance.toLocaleString()}`} color="gold-deep" trend="Verified" />
        <StatCard title="Command Staff" value={users.length} color="crimson" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-xl shadow-amber-900/5 border border-amber-100">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-black text-red-950 tracking-tight">System Velocity</h3>
            <div className="bg-amber-50 px-4 py-2 rounded-xl text-[10px] font-black text-amber-600 uppercase tracking-widest">Global Telemetry</div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d97706" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#d97706" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fff1f2" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#92400e'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#92400e'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 40px 60px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="count" stroke="#d97706" strokeWidth={5} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-red-950 p-10 rounded-[3.5rem] shadow-2xl text-white relative overflow-hidden border border-amber-500/10">
          {/* Subtle Background pattern or glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-[60px] rounded-full"></div>
          
          <h3 className="text-2xl font-black mb-8 tracking-tight text-amber-400">Node Reserves</h3>
          <div className="space-y-8">
            {providers.slice(0, 4).map(provider => (
              <div key={provider.id} className="group cursor-pointer">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-black text-amber-100/40 uppercase tracking-widest group-hover:text-amber-400 transition-colors">{provider.name}</span>
                  <span className="text-sm font-black text-amber-400">₹{provider.balance.toLocaleString()}</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-2 border border-white/5 p-[1px]">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${provider.balance < 1000 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-gradient-to-r from-amber-600 to-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.3)]'}`}
                    style={{ width: `${Math.min((provider.balance / 5000) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-12 py-5 bg-white/5 hover:bg-amber-500 hover:text-red-950 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.3em] border border-white/10 transition-all shadow-xl">
            Audit All Partners
          </button>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: number | string; color: string; trend?: string }> = ({ title, value, color, trend }) => {
  return (
    <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-amber-900/5 border border-amber-50 group hover:border-amber-500/40 transition-all duration-500 hover:-translate-y-1">
      <p className="text-[10px] font-black text-amber-600 uppercase tracking-[0.3em] mb-2">{title}</p>
      <h2 className="text-4xl font-black text-red-950 mb-3 tracking-tighter">{value}</h2>
      {trend && (
        <span className="text-[9px] font-black text-amber-600 bg-amber-50 px-3 py-1.5 rounded-xl uppercase tracking-widest border border-amber-100">
          {trend}
        </span>
      )}
    </div>
  );
};

export default Dashboard;
