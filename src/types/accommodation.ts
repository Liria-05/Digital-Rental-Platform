export type AccommodationCategory = 'student_hostel' | 'private_accommodation';

export type FurnishingStatus = 'fully_furnished' | 'semi_furnished' | 'unfurnished';

export type PriceUnit = 'per_person' | 'entire_unit';

export type PricePeriod = 'monthly' | 'semester';

export type AvailabilityStatus = 'available' | 'few_rooms_left' | 'fully_booked' | 'contact_landlord';

export type VerificationStatus = 'verified' | 'pending' | 'unverified';

export type UniversityRecommendationStatus = 'official_recommended' | 'independent';

export type PriceVerificationStatus = 'recently_confirmed' | 'awaiting_confirmation' | 'price_outdated';

export interface RoomType {
  roomTypeId: string;
  roomName: string; // e.g. "Single Room", "Twin Sharing", "Studio Apartment", "4-Sharing"
  occupants: number;
  pricePerPerson: number; // in KSh
  totalRoomPrice: number; // in KSh
  bedType: string; // e.g. "Single Bed", "Bunk Bed", "Double Bed"
  bathroomType: 'ensuite' | 'shared';
  kitchenType: 'private_kitchenette' | 'communal_kitchen' | 'none';
  furnishing: FurnishingStatus;
  hasStudyDesk: boolean;
  hasWardrobe: boolean;
  hasBalcony: boolean;
  availableSpaces: number;
  pricePeriod: PricePeriod; // 'monthly' | 'semester'
}

export interface PriceAuditRecord {
  auditId: string;
  listingId: string;
  previousMonthlyPrice?: number;
  newMonthlyPrice?: number;
  previousSemesterPrice?: number;
  newSemesterPrice?: number;
  previousAvailability?: string;
  newAvailability?: string;
  previousVerificationStatus?: PriceVerificationStatus;
  newVerificationStatus?: PriceVerificationStatus;
  updatedBy: string; // user email or landlord/admin name
  reason: string;
  timestamp: string; // ISO date string
}

export interface AccommodationListing {
  listingId: string;
  landlordId?: string;
  propertyName: string;
  description: string;
  neighbourhood: string; // "USIU Road", "Mirema", "Roysambu", "Thome", "Garden Estate", "Kasarani", "Ruaraka", "Lumumba Drive"
  physicalAddress: string;
  landmark: string;
  contactPhone: string;
  contactEmail?: string;
  latitude: number;
  longitude: number;
  distanceFromUSIUA: number; // calculated straight-line km
  walkingDistanceKm?: number;
  walkingTimeMin?: number;
  drivingDistanceKm?: number;
  drivingTimeMin?: number;
  accommodationCategory: AccommodationCategory;
  furnishingStatus: FurnishingStatus;
  furnishingDetails: string[];
  roomTypes: RoomType[];
  monthlyPrice: number; // starting or representative monthly price in KSh
  semesterPrice?: number; // semester pricing if available in KSh
  priceUnit: PriceUnit;
  pricePeriod: PricePeriod;
  depositAmount: number; // refundable deposit in KSh
  registrationFee: number; // non-refundable registration/service fee in KSh
  additionalFees: number; // other mandatory fees in KSh (e.g. keycard deposit, garbage)
  additionalFeesDescription?: string;
  amenities: string[];
  images: string[];
  totalRooms: number;
  availableRooms: number;
  availabilityStatus: AvailabilityStatus;
  platformVerificationStatus: VerificationStatus;
  universityRecommendationStatus: UniversityRecommendationStatus;
  priceVerificationStatus: PriceVerificationStatus;
  priceSource: string; // e.g. "USIU-A Off-Campus Guide", "Official Landlord Submission"
  priceVerifiedAt: string; // ISO string or human date e.g. "2024-10-15"
  availabilityVerifiedAt: string;
  rating?: number;
  reviewsCount?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FilterState {
  searchQuery: string;
  neighbourhood: string;
  maxMonthlyBudget: number | null;
  minMonthlyBudget: number | null;
  pricingPeriod: 'all' | 'monthly' | 'semester';
  accommodationCategory: 'all' | AccommodationCategory;
  roomSharing: 'all' | 'single' | 'double_twin' | 'multi_sharing' | 'apartment';
  furnishing: 'all' | FurnishingStatus;
  maxDistanceKm: number | null; // 0.5, 1, 2, 3, 5, 10
  availability: 'all' | 'available_only';
  verifiedOnly: boolean;
  universityRecommendedOnly: boolean;
  sortBy: 'price_asc' | 'price_desc' | 'distance_asc' | 'rating_desc';
}
