import React from 'react';
import { ArrowRight } from 'lucide-react';
import { FilterState } from '../../types/accommodation';

interface HomePageProps {
  onNavigateToBrowse: (preFilter?: Partial<FilterState>) => void;
  onOpenBudgetCalc?: () => void;
  onViewProperty?: (listing: any) => void;
  listings?: any[];
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigateToBrowse }) => {
  return (
    <div className="py-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-900 via-amber-800 to-amber-950 text-white p-8 sm:p-14 shadow-xl text-center">
        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Find Your Student Home Near USIU-Africa
          </h1>

          <p className="text-sm sm:text-base text-amber-100/90 leading-relaxed max-w-xl mx-auto">
            Explore student hostels, private bedsitters, and studio apartments near USIU-Africa with clear monthly rates and walking distances.
          </p>

          {/* Quick Budget Filters */}
          <div className="pt-2 space-y-3">
            <span className="text-xs font-bold text-amber-200 uppercase tracking-wider block">
              Quick Budget:
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigateToBrowse({ maxMonthlyBudget: 8000, minMonthlyBudget: null })}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors border border-white/15 cursor-pointer"
              >
                Under KSh 8,000
              </button>
              <button
                type="button"
                onClick={() => onNavigateToBrowse({ minMonthlyBudget: 8001, maxMonthlyBudget: 15000 })}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors border border-white/15 cursor-pointer"
              >
                KSh 8k – 15k
              </button>
              <button
                type="button"
                onClick={() => onNavigateToBrowse({ minMonthlyBudget: 15001, maxMonthlyBudget: null })}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors border border-white/15 cursor-pointer"
              >
                KSh 15k+ Premium
              </button>
              <button
                type="button"
                onClick={() => onNavigateToBrowse({ minMonthlyBudget: null, maxMonthlyBudget: null, neighbourhood: 'all' })}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition-all flex items-center gap-1 shadow-md cursor-pointer"
              >
                <span>Browse All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Decorative background glows */}
        <div className="absolute -top-10 -right-10 w-60 h-60 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-amber-600/20 rounded-full blur-3xl pointer-events-none" />
      </section>
    </div>
  );
};
