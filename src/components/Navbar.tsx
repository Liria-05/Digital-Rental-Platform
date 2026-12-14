import React, { useState, useEffect } from 'react';
import {
  Building2,
  Bookmark,
  Scale,
  User,
  Menu,
  X,
} from 'lucide-react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '../services/firebase';

export type NavTab = 'home' | 'browse' | 'about' | 'contact' | 'auth';

interface NavbarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenCompare: () => void;
  onOpenSaved: () => void;
  compareCount: number;
  savedCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onOpenCompare,
  onOpenSaved,
  compareCount,
  savedCount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(() => {
    try {
      const stored = localStorage.getItem('usiu_auth_user') || localStorage.getItem('usiu_dev_user');
      return auth.currentUser || (stored ? JSON.parse(stored) : null);
    } catch {
      return auth.currentUser;
    }
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
      } else {
        try {
          const stored = localStorage.getItem('usiu_auth_user') || localStorage.getItem('usiu_dev_user');
          setCurrentUser(stored ? JSON.parse(stored) : null);
        } catch {
          setCurrentUser(null);
        }
      }
    });

    const handleStorage = () => {
      try {
        const stored = localStorage.getItem('usiu_auth_user') || localStorage.getItem('usiu_dev_user');
        setCurrentUser(auth.currentUser || (stored ? JSON.parse(stored) : null));
      } catch {
        setCurrentUser(auth.currentUser);
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      unsub();
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const handleNavClick = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs">
      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-white shadow-md shadow-amber-900/10 group-hover:scale-105 transition-transform">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight block">
                USIU-A StudentRent
              </span>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Off-Campus Accommodation Finder
              </p>
            </div>
          </button>

          {/* Clean Primary Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => handleNavClick('home')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                currentTab === 'home'
                  ? 'bg-amber-50 text-amber-900 shadow-2xs font-extrabold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Home
            </button>

            <button
              onClick={() => handleNavClick('browse')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                currentTab === 'browse'
                  ? 'bg-amber-50 text-amber-900 shadow-2xs font-extrabold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Browse Properties
            </button>

            <button
              onClick={() => handleNavClick('about')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                currentTab === 'about'
                  ? 'bg-amber-50 text-amber-900 shadow-2xs font-extrabold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              About Us
            </button>

            <button
              onClick={() => handleNavClick('contact')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                currentTab === 'contact'
                  ? 'bg-amber-50 text-amber-900 shadow-2xs font-extrabold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Right Action Icons & Login/Signup Button */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Compare Tool button */}
            {compareCount > 0 && (
              <button
                onClick={onOpenCompare}
                className="flex items-center gap-1.5 px-2.5 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-semibold border border-blue-200 transition-colors"
                title="View Compare Matrix"
              >
                <Scale className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline">Compare</span>
                <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {compareCount}
                </span>
              </button>
            )}

            {/* Saved Favourites */}
            <button
              onClick={onOpenSaved}
              className="relative p-2 text-slate-600 hover:text-amber-700 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200"
              title="Saved Properties"
            >
              <Bookmark className="w-4 h-4" />
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-600 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                  {savedCount}
                </span>
              )}
            </button>

            {/* Login / Sign Up Button */}
            <button
              onClick={() => handleNavClick('auth')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                currentTab === 'auth'
                  ? 'bg-amber-700 text-white shadow-xs'
                  : currentUser
                  ? 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
                  : 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>{currentUser ? (currentUser.displayName?.split(' ')[0] || 'My Account') : 'Login / Sign Up'}</span>
            </button>

            {/* Mobile Hamburger Menu */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-slate-100 space-y-1">
            <button
              onClick={() => handleNavClick('home')}
              className={`w-full text-left px-3.5 py-2 rounded-xl text-xs font-bold ${
                currentTab === 'home' ? 'bg-amber-50 text-amber-900' : 'text-slate-700'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => handleNavClick('browse')}
              className={`w-full text-left px-3.5 py-2 rounded-xl text-xs font-bold ${
                currentTab === 'browse' ? 'bg-amber-50 text-amber-900' : 'text-slate-700'
              }`}
            >
              Browse Properties
            </button>
            <button
              onClick={() => handleNavClick('about')}
              className={`w-full text-left px-3.5 py-2 rounded-xl text-xs font-bold ${
                currentTab === 'about' ? 'bg-amber-50 text-amber-900' : 'text-slate-700'
              }`}
            >
              About Us
            </button>
            <button
              onClick={() => handleNavClick('contact')}
              className={`w-full text-left px-3.5 py-2 rounded-xl text-xs font-bold ${
                currentTab === 'contact' ? 'bg-amber-50 text-amber-900' : 'text-slate-700'
              }`}
            >
              Contact
            </button>
            <button
              onClick={() => handleNavClick('auth')}
              className={`w-full text-left px-3.5 py-2 rounded-xl text-xs font-bold ${
                currentTab === 'auth' ? 'bg-amber-50 text-amber-900' : 'text-slate-700'
              }`}
            >
              {currentUser ? 'My Account' : 'Login / Sign Up'}
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
