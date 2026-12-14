import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  Unsubscribe
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { AccommodationListing, PriceAuditRecord, PriceVerificationStatus, AvailabilityStatus } from '../types/accommodation';
import { SEED_ACCOMMODATIONS } from '../data/seedAccommodations';
import { calculateHaversineDistance, estimateWalkingMetrics, estimateDrivingMetrics } from '../utils/distance';

const LISTINGS_COLLECTION = 'accommodationListings';

const EXCLUDED_IDS = new Set([
  'paragon-property-residences',
  'new-peniel-hostels',
  'garden-estate-student-residence'
]);

/**
 * Initializes Firestore with real USIU-A seed accommodations if the collection is empty.
 */
export async function seedInitialAccommodationsIfNeeded(): Promise<AccommodationListing[]> {
  try {
    const snap = await getDocs(collection(db, LISTINGS_COLLECTION));
    if (snap.empty) {
      console.log('Seeding initial accommodation listings into Firestore...');
      for (const item of SEED_ACCOMMODATIONS) {
        await setDoc(doc(db, LISTINGS_COLLECTION, item.listingId), item);
      }
      return SEED_ACCOMMODATIONS;
    } else {
      const docs: AccommodationListing[] = [];
      snap.forEach(d => {
        const item = d.data() as AccommodationListing;
        if (!EXCLUDED_IDS.has(item.listingId) && !item.propertyName.toLowerCase().includes('paragon')) {
          docs.push(item);
        }
      });
      return docs;
    }
  } catch (error) {
    console.warn('Firestore initial fetch fallback to seed:', error);
    return SEED_ACCOMMODATIONS;
  }
}

/**
 * Subscribes to real-time changes in accommodation listings
 */
export function subscribeToAccommodations(
  onSuccess: (listings: AccommodationListing[]) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const q = collection(db, LISTINGS_COLLECTION);
  
  return onSnapshot(
    q,
    (snapshot) => {
      const items: AccommodationListing[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as AccommodationListing;
        if (EXCLUDED_IDS.has(data.listingId) || data.propertyName.toLowerCase().includes('paragon')) {
          return;
        }
        // Recalculate distance dynamically if coordinates are present
        const straightLine = calculateHaversineDistance(data.latitude, data.longitude);
        const walking = estimateWalkingMetrics(straightLine);
        const driving = estimateDrivingMetrics(straightLine);
        items.push({
          ...data,
          contactPhone: '0743572697',
          contactEmail: 'boniellaigiraneza@gmail.com',
          distanceFromUSIUA: straightLine,
          walkingDistanceKm: data.walkingDistanceKm || walking.distanceKm,
          walkingTimeMin: data.walkingTimeMin || walking.timeMinutes,
          drivingDistanceKm: data.drivingDistanceKm || driving.distanceKm,
          drivingTimeMin: data.drivingTimeMin || driving.timeMinutes
        });
      });
      // Sort by distance from USIU-A by default
      items.sort((a, b) => a.distanceFromUSIUA - b.distanceFromUSIUA);
      onSuccess(items);
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, LISTINGS_COLLECTION);
      if (onError) onError(err);
    }
  );
}

/**
 * Update property price and availability with audit logging
 */
export async function updateListingPriceAndAvailability(
  listingId: string,
  updates: {
    monthlyPrice?: number;
    semesterPrice?: number;
    availabilityStatus?: AvailabilityStatus;
    priceVerificationStatus?: PriceVerificationStatus;
    priceSource?: string;
    updatedBy: string;
    reason: string;
  },
  currentListing: AccommodationListing
): Promise<void> {
  const listingRef = doc(db, LISTINGS_COLLECTION, listingId);
  const now = new Date().toISOString();

  // Create audit record
  const auditRecord: PriceAuditRecord = {
    auditId: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    listingId,
    previousMonthlyPrice: currentListing.monthlyPrice,
    newMonthlyPrice: updates.monthlyPrice !== undefined ? updates.monthlyPrice : currentListing.monthlyPrice,
    previousSemesterPrice: currentListing.semesterPrice,
    newSemesterPrice: updates.semesterPrice !== undefined ? updates.semesterPrice : currentListing.semesterPrice,
    previousAvailability: currentListing.availabilityStatus,
    newAvailability: updates.availabilityStatus || currentListing.availabilityStatus,
    previousVerificationStatus: currentListing.priceVerificationStatus,
    newVerificationStatus: updates.priceVerificationStatus || currentListing.priceVerificationStatus,
    updatedBy: updates.updatedBy,
    reason: updates.reason,
    timestamp: now
  };

  try {
    // 1. Update listing
    await updateDoc(listingRef, {
      ...(updates.monthlyPrice !== undefined && { monthlyPrice: updates.monthlyPrice }),
      ...(updates.semesterPrice !== undefined && { semesterPrice: updates.semesterPrice }),
      ...(updates.availabilityStatus && { availabilityStatus: updates.availabilityStatus }),
      ...(updates.priceVerificationStatus && { priceVerificationStatus: updates.priceVerificationStatus }),
      ...(updates.priceSource && { priceSource: updates.priceSource }),
      priceVerifiedAt: now.split('T')[0],
      availabilityVerifiedAt: now.split('T')[0],
      updatedAt: now
    });

    // 2. Append to subcollection priceAudits
    const auditsRef = collection(db, LISTINGS_COLLECTION, listingId, 'priceAudits');
    await setDoc(doc(auditsRef, auditRecord.auditId), auditRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${LISTINGS_COLLECTION}/${listingId}`);
  }
}

/**
 * Fetch price audit history for a listing
 */
export async function fetchPriceAudits(listingId: string): Promise<PriceAuditRecord[]> {
  try {
    const auditsRef = collection(db, LISTINGS_COLLECTION, listingId, 'priceAudits');
    const q = query(auditsRef, orderBy('timestamp', 'desc'));
    const snap = await getDocs(q);
    const results: PriceAuditRecord[] = [];
    snap.forEach((d) => results.push(d.data() as PriceAuditRecord));
    return results;
  } catch (error) {
    console.warn('Could not fetch price audits:', error);
    return [];
  }
}

/**
 * Save / create a new accommodation listing
 */
export async function createAccommodationListing(listing: AccommodationListing): Promise<void> {
  try {
    const straightLine = calculateHaversineDistance(listing.latitude, listing.longitude);
    const walking = estimateWalkingMetrics(straightLine);
    const driving = estimateDrivingMetrics(straightLine);
    const completeListing: AccommodationListing = {
      ...listing,
      distanceFromUSIUA: straightLine,
      walkingDistanceKm: walking.distanceKm,
      walkingTimeMin: walking.timeMinutes,
      drivingDistanceKm: driving.distanceKm,
      drivingTimeMin: driving.timeMinutes
    };

    await setDoc(doc(db, LISTINGS_COLLECTION, listing.listingId), completeListing);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${LISTINGS_COLLECTION}/${listing.listingId}`);
  }
}
