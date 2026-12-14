import React, { useState, useEffect, useMemo } from 'react';
import { Navbar, NavTab } from './components/Navbar';
import { HomePage } from './components/pages/HomePage';
import { BrowsePropertiesPage } from './components/pages/BrowsePropertiesPage';
import { AboutUsPage } from './components/pages/AboutUsPage';
import { ContactPage } from './components/pages/ContactPage';
import { AuthPage } from './components/pages/AuthPage';

import { PropertyDetailModal } from './components/PropertyDetailModal';
import { ComparisonModal } from './components/ComparisonModal';
import { BudgetCalculatorModal } from './components/BudgetCalculatorModal';
import { AdminManagerModal } from './components/AdminManagerModal';
import { SavedPropertiesModal } from './components/SavedPropertiesModal';

import {
  AccommodationListing,
  FilterState,
} from './types/accommodation';
import {
  seedInitialAccommodationsIfNeeded,
  subscribeToAccommodations,
} from './services/accommodationService';
import { USIUA_COORDINATES } from './utils/distance';
import { Building2, Heart, Scale, Bookmark } from 'lucide-react';

const INITIAL_FILTERS: FilterState = {
  searchQuery: '',
  neighbourhood: 'all',
  maxMonthlyBudget: null,
  minMonthlyBudget: null,
  pricingPeriod: 'all',
  accommodationCategory: 'all',
  roomSharing: 'all',
  furnishing: 'all',
  maxDistanceKm: null,
  availability: 'all',
  verifiedOnly: false,
  universityRecommendedOnly: false,
  sortBy: 'distance_asc',
};

export default function App() {
  const [currentTab, setCurrentTab] = useState<NavTab>('home');
  const [listings, setListings] = useState<AccommodationListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);

  // Modals state
  const [selectedListing, setSelectedListing] = useState<AccommodationListing | null>(null);
  const [savedListingIds, setSavedListingIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('usiu_saved_listings');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [compareListingIds, setCompareListingIds] = useState<string[]>([]);

  const [isBudgetCalcOpen, setIsBudgetCalcOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isSavedOpen, setIsSavedOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Sync saved to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('usiu_saved_listings', JSON.stringify(savedListingIds));
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }
  }, [savedListingIds]);

  // Initial fetch and subscription
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    async function init() {
      try {
        const initial = await seedInitialAccommodationsIfNeeded();
        setListings(initial);
      } catch (err) {
        console.warn('Initial seed error:', err);
      } finally {
        setLoading(false);
      }

      unsubscribe = subscribeToAccommodations(
        (updatedListings) => {
          setListings(updatedListings);
          setLoading(false);
        },
        (err) => {
          console.warn('Subscription error:', err);
        }
      );
    }

    init();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Filter listings
  const filteredListings = useMemo(() => {
    return listings
      .filter((item) => {
        // Search query
        if (filters.searchQuery.trim()) {
          const query = filters.searchQuery.toLowerCase();
          const matchName = item.propertyName.toLowerCase().includes(query);
          const matchNeighbourhood = item.neighbourhood.toLowerCase().includes(query);
          const matchAddress = item.physicalAddress.toLowerCase().includes(query);
          const matchAmenity = item.amenities.some((a) => a.toLowerCase().includes(query));
          if (!matchName && !matchNeighbourhood && !matchAddress && !matchAmenity) {
            return false;
          }
        }

        // Neighbourhood
        if (filters.neighbourhood !== 'all' && item.neighbourhood !== filters.neighbourhood) {
          return false;
        }

        // Distance from USIU-A (configurable radius)
        if (filters.maxDistanceKm !== null && item.distanceFromUSIUA > filters.maxDistanceKm) {
          return false;
        }

        // Monthly Budget
        if (filters.minMonthlyBudget !== null && item.monthlyPrice < filters.minMonthlyBudget) {
          return false;
        }
        if (filters.maxMonthlyBudget !== null && item.monthlyPrice > filters.maxMonthlyBudget) {
          return false;
        }

        // Pricing Period (Monthly vs Semester)
        if (filters.pricingPeriod === 'semester' && !item.semesterPrice) {
          return false;
        }

        // Accommodation Category
        if (
          filters.accommodationCategory !== 'all' &&
          item.accommodationCategory !== filters.accommodationCategory
        ) {
          return false;
        }

        // Furnishing
        if (filters.furnishing !== 'all' && item.furnishingStatus !== filters.furnishing) {
          return false;
        }

        // Room Sharing Preference
        if (filters.roomSharing !== 'all') {
          const matchRoom = item.roomTypes.some((r) => {
            if (filters.roomSharing === 'single') return r.occupants === 1;
            if (filters.roomSharing === 'double_twin') return r.occupants === 2;
            if (filters.roomSharing === 'multi_sharing') return r.occupants >= 3;
            if (filters.roomSharing === 'apartment')
              return item.accommodationCategory === 'private_accommodation';
            return true;
          });
          if (!matchRoom) return false;
        }

        // Availability filter
        if (filters.availability === 'available_only') {
          if (item.availabilityStatus === 'fully_booked') return false;
        }

        // University Recommended filter
        if (
          filters.universityRecommendedOnly &&
          item.universityRecommendationStatus !== 'official_recommended'
        ) {
          return false;
        }

        // Verified only
        if (filters.verifiedOnly && item.platformVerificationStatus !== 'verified') {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === 'price_asc') return a.monthlyPrice - b.monthlyPrice;
        if (filters.sortBy === 'price_desc') return b.monthlyPrice - a.monthlyPrice;
        if (filters.sortBy === 'rating_desc') return (b.rating || 0) - (a.rating || 0);
        return a.distanceFromUSIUA - b.distanceFromUSIUA;
      });
  }, [listings, filters]);

  // Handle Save / Bookmark
  const handleToggleSave = (listingId: string) => {
    setSavedListingIds((prev) =>
      prev.includes(listingId) ? prev.filter((id) => id !== listingId) : [...prev, listingId]
    );
  };

  // Handle Compare (up to 4)
  const handleToggleCompare = (listing: AccommodationListing) => {
    setCompareListingIds((prev) => {
      if (prev.includes(listing.listingId)) {
        return prev.filter((id) => id !== listing.listingId);
      }
      if (prev.length >= 4) {
        alert('You can compare a maximum of 4 accommodation properties side by side.');
        return prev;
      }
      return [...prev, listing.listingId];
    });
  };

  const comparedProperties = useMemo(() => {
    return listings.filter((l) => compareListingIds.includes(l.listingId));
  }, [listings, compareListingIds]);

  const savedProperties = useMemo(() => {
    return listings.filter((l) => savedListingIds.includes(l.listingId));
  }, [listings, savedListingIds]);

  // Navigate helper to Browse with optional pre-filters
  const handleNavigateToBrowse = (preFilter?: Partial<FilterState>) => {
    if (preFilter) {
      setFilters((prev) => ({ ...prev, ...preFilter }));
    }
    setCurrentTab('browse');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-amber-500 selection:text-white">
      {/* Clean Navbar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenCompare={() => setIsCompareOpen(true)}
        onOpenSaved={() => setIsSavedOpen(true)}
        compareCount={compareListingIds.length}
        savedCount={savedListingIds.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentTab === 'home' && (
          <HomePage
            onNavigateToBrowse={handleNavigateToBrowse}
            onOpenBudgetCalc={() => setIsBudgetCalcOpen(true)}
            onViewProperty={(item) => setSelectedListing(item)}
            listings={listings}
          />
        )}

        {currentTab === 'browse' && (
          <BrowsePropertiesPage
            listings={listings}
            filteredListings={filteredListings}
            filters={filters}
            onFilterChange={(newFilters) => setFilters((prev) => ({ ...prev, ...newFilters }))}
            onClearFilters={() => setFilters(INITIAL_FILTERS)}
            onViewDetails={(item) => setSelectedListing(item)}
            onToggleSave={handleToggleSave}
            savedListingIds={savedListingIds}
            onToggleCompare={handleToggleCompare}
            compareListingIds={compareListingIds}
            loading={loading}
          />
        )}

        {currentTab === 'about' && (
          <AboutUsPage onNavigateToBrowse={() => handleNavigateToBrowse()} />
        )}

        {currentTab === 'contact' && <ContactPage />}

        {currentTab === 'auth' && (
          <AuthPage
            onOpenSaved={() => setIsSavedOpen(true)}
            onOpenCompare={() => setIsCompareOpen(true)}
            onOpenAdmin={() => setIsAdminOpen(true)}
            savedCount={savedListingIds.length}
          />
        )}
      </main>

      {/* Floating Compare Drawer Bar if items are selected */}
      {compareListingIds.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-4 border border-slate-700/80 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-500 text-white text-xs font-bold flex items-center justify-center">
              {compareListingIds.length}
            </span>
            <span className="text-xs font-semibold">Accommodations Selected</span>
          </div>
          <button
            onClick={() => setIsCompareOpen(true)}
            className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl transition-colors shadow-xs cursor-pointer"
          >
            Compare Side-by-Side
          </button>
          <button
            onClick={() => setCompareListingIds([])}
            className="text-[11px] text-slate-400 hover:text-white underline ml-1 cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}

      {/* Modals */}
      <PropertyDetailModal
        listing={selectedListing}
        onClose={() => setSelectedListing(null)}
        onToggleSave={handleToggleSave}
        isSaved={selectedListing ? savedListingIds.includes(selectedListing.listingId) : false}
        onToggleCompare={handleToggleCompare}
        isCompared={selectedListing ? compareListingIds.includes(selectedListing.listingId) : false}
      />

      <ComparisonModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        properties={comparedProperties}
        onRemoveProperty={(id) => setCompareListingIds((prev) => prev.filter((i) => i !== id))}
        onViewProperty={(listing) => {
          setIsCompareOpen(false);
          setSelectedListing(listing);
        }}
      />

      <BudgetCalculatorModal
        isOpen={isBudgetCalcOpen}
        onClose={() => setIsBudgetCalcOpen(false)}
        listings={listings}
        onSelectListing={(listing) => {
          setIsBudgetCalcOpen(false);
          setSelectedListing(listing);
        }}
      />

      <SavedPropertiesModal
        isOpen={isSavedOpen}
        onClose={() => setIsSavedOpen(false)}
        savedListings={savedProperties}
        onRemoveSaved={handleToggleSave}
        onViewDetails={(listing) => {
          setIsSavedOpen(false);
          setSelectedListing(listing);
        }}
      />

      <AdminManagerModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        listings={listings}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-amber-700" />
            <span className="font-bold text-slate-800">USIU-A StudentRent</span>
            <span>• Off-Campus Housing Directorate Reference Guide</span>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium">
            <button
              onClick={() => handleNavigateToBrowse()}
              className="hover:text-amber-700 cursor-pointer"
            >
              Browse Properties
            </button>
            <button
              onClick={() => {
                setCurrentTab('about');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-amber-700 cursor-pointer"
            >
              About Us
            </button>
            <button
              onClick={() => {
                setCurrentTab('contact');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-amber-700 cursor-pointer"
            >
              Contact
            </button>
            <button
              onClick={() => {
                setCurrentTab('auth');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-amber-700 cursor-pointer"
            >
              Login / Sign Up
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
