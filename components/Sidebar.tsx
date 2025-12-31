
import React from 'react';
import { Role } from '../types';

interface SidebarProps {
  currentRole: Role;
  activeView: string;
  setActiveView: (view: string) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentRole, activeView, setActiveView, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', roles: [Role.ADMIN, Role.MIS, Role.QA, Role.TC] },
    { id: 'leads', label: 'Pipeline', roles: [Role.ADMIN, Role.MIS, Role.QA, Role.TC] },
    { id: 'communications', label: 'Communications', roles: [Role.ADMIN, Role.MIS, Role.QA, Role.TC] },
    { id: 'providers', label: 'Partners', roles: [Role.ADMIN, Role.MIS] },
    { id: 'users', label: 'Team', roles: [Role.ADMIN, Role.MIS] },
    { id: 'reports', label: 'Reports', roles: [Role.ADMIN, Role.MIS, Role.QA, Role.TC] },
  ];

  return (
    <div className="w-64 h-full bg-[#1c0202] text-white flex flex-col fixed left-0 top-0 shadow-2xl z-20 border-r border-amber-500/10">
      <div className="p-10 flex items-center gap-4">
        <div className="w-12 h-12 bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 rounded-2xl flex items-center justify-center font-black text-red-950 shadow-xl shadow-amber-500/10 border border-white/10">FC</div>
        <div className="flex flex-col">
          <h1 className="text-xl font-black tracking-tighter leading-none text-amber-400">FIRST CALL</h1>
          <span className="text-[10px] text-amber-600 font-bold tracking-[0.3em] mt-1 uppercase">Command</span>
        </div>
      </div>
      
      <div className="flex-1 px-5 py-6 space-y-2">
        {menuItems.filter(item => item.roles.includes(currentRole)).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className={`w-full text-left px-5 py-4 rounded-2xl flex items-center gap-4 transition-all duration-300 ${
              activeView === item.id 
                ? 'bg-amber-500 text-red-950 shadow-xl shadow-amber-500/10 font-black' 
                : 'text-amber-100/40 hover:text-amber-400 hover:bg-white/5 font-bold'
            }`}
          >
            <span className="text-sm">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="p-8 border-t border-white/5 bg-black/40">
        <div className="mb-6 text-[10px] font-black text-amber-500/30 uppercase tracking-[0.3em] px-2">
          {currentRole} STATUS
        </div>
        <button 
          onClick={onLogout}
          className="w-full bg-white/5 hover:bg-red-800/80 text-amber-500/80 hover:text-white py-3.5 rounded-2xl text-xs font-black transition-all border border-white/5 uppercase tracking-widest"
        >
          Terminate
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
