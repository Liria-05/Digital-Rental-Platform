import React from 'react';
import {
  Building2,
  CheckCircle2,
} from 'lucide-react';
import { USIUA_COORDINATES } from '../../utils/distance';

interface AboutUsPageProps {
  onNavigateToBrowse: () => void;
}

export const AboutUsPage: React.FC<AboutUsPageProps> = () => {
  return (
    <div className="space-y-10 pb-12 max-w-4xl mx-auto">
      {/* Hero Banner */}
      <section className="text-center space-y-3 pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200">
          <Building2 className="w-4 h-4 text-amber-700" />
          <span>About USIU-A StudentRent</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Safe & Affordable Housing for USIU-Africa Students
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          Helping students find verified hostels, bedsitters, and studio apartments near campus with transparent pricing and zero broker fees.
        </p>
      </section>

      {/* Story & Mission Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs">
        <div className="space-y-3.5">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
            Our Purpose
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Clear Pricing & Walking Distances
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Students at USIU-Africa search for quality accommodation around campus. We provide clear pricing, verified distances, and direct landlord connections.
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">
            USIU-A StudentRent connects students directly with property managers and calculates exact walking distances from the campus gates.
          </p>

          <div className="pt-1 flex flex-col gap-2 text-xs font-semibold text-slate-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Zero agent commission fees for students</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Simple, transparent monthly pricing</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Direct student booking via 0743572697 & email</span>
            </div>
          </div>
        </div>

        <div className="relative rounded-2xl overflow-hidden shadow-md aspect-4/3 bg-slate-100 border border-slate-200">
          <img
            src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80"
            alt="USIU student accommodation"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent flex items-end p-4">
            <div className="text-white text-xs">
              <span className="text-amber-400 font-bold text-[10px] uppercase block">Campus Location</span>
              <p className="font-bold text-sm">{USIUA_COORDINATES.name}</p>
              <p className="text-[11px] text-slate-300 font-mono">Off USIU Road, Nairobi, Kenya</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
