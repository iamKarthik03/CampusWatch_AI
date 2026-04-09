import React from 'react';
import { ShieldCheck, LogOut } from 'lucide-react';
import { auth } from '../../firebase/config';
import { signOut } from 'firebase/auth';

export default function TopNav({ user, role }) {
  return (
    <nav className="bg-[#0F172A] text-white p-5 px-8 flex justify-between items-center shadow-xl">

      {/* Left */}
      <div className="flex items-center gap-4">
        <div className="bg-blue-600 p-2 rounded-xl">
          <ShieldCheck size={24} />
        </div>

        <div>
          <h1 className="text-xl font-bold">CampusWatch</h1>
          <p className="text-xs text-blue-400 uppercase">{role === 'user' ? 'User Portal' : role + ' Portal'}</p>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-6">

        <div className="text-right hidden sm:block">
          <p className="text-xs text-slate-400">{user.email}</p>
          <p className="text-xs text-emerald-400">Active</p>
        </div>

        <button
          onClick={() => {
            signOut(auth);
            window.location.reload(); // 🔥 simple reset
          }}
          className="bg-white/10 p-3 rounded-xl hover:bg-red-500/20"
        >
          <LogOut />
        </button>
      </div>
    </nav>
  );
}