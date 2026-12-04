// Turns a row from /api/v1/properties into the exact shape every listing
// component in this app reads, and decides whether the built-in sample
// listings are allowed on the public feed at all.
//
// Why this file exists: the API answers with database columns
// (propertyFor / propertyType / bedrooms / superBuiltUpArea / images[].url),
// while the cards, the filters and the detail page were written against the
// sample objects in src/data/mockProperties.js (purpose / type / bhk /
// areaSqFt / images[]). A live row was therefore thrown out by the first
// "buy vs rent" filter and rendered with blank fields, which left only the
// samples on screen -- the site looked static even when the API answered.
//
// Nothing here invents a value. A column the database does not have stays
// empty, prices and areas are only derived from numbers the row really
// carries, and `verified` stays false until a real listing row says so.

import { INITIAL_PROPERTIES } from './mockProperties';
import { REAL_LISTINGS } from './realListings';

const env = (typeof import.meta !== 'undefined' && import.meta.env) || {};

const truthy = (val) => {
  const s = String(val === undefined || val === null ? '' : val)
    .trim()
    .toLowerCase();
  return s === 'true' || s === '1' || s === 'on' || s === 'yes';
};

// The ten built-in listings are demo content: invented titles, invented owner
// names and invented phone numbers. On a public site they read as real
// inventory, so they are OFF unless somebody explicitly asks for the showroom
// view with VITE_SHOW_SAMPLE_LISTINGS=true (then rebuild).
export const SHOW_SAMPLE_LISTINGS = truthy(env.VITE_SHOW_SAMPLE_LISTINGS);

// What the public feed is allowed to add on top of the database rows.
//
// REAL_LISTINGS is real inventory supplied by the site owner, so it is always
// shown. INITIAL_PROPERTIES is demo content and stays behind the switch above.
export const SAMPLE_FEED = [
  ...REAL_LISTINGS,
  ...(SHOW_SAMPLE_LISTINGS ? INITIAL_PROPERTIES : [])
];

// ---------------------------------------------------------------------------
// Enum -> UI vocabulary. The right-hand values are the ones the filter option
// lists in src/data/mockProperties.js already use.
// ---------------------------------------------------------------------------

const TYPE_MAP = {
  APARTMENT: 'apartment',
  BUILDER_FLOOR: 'builder-floor',
  VILLA: 'villa',
  INDEPENDENT_HOUSE: 'villa',
  PLOT: 'plot',
  AGRICULTURAL_LAND: 'plot',
  OFFICE_SPACE: 'commercial',
  SHOP: 'commercial',
  SHOWROOM: 'commercial',
  WAREHOUSE: 'commercial',
  INDUSTRIAL_SHED: 'commercial'
};

const FURNISHING_MAP = {
  FULLY_FURNISHED: 'Fully Furnished',
  SEMI_FURNISHED: 'Semi-Furnished',
  UNFURNISHED: 'Unfurnished'
};

const POSSESSION_MAP = {
  READY_TO_MOVE: 'Ready to Move',
  UNDER_CONSTRUCTION: 'Under Construction',
  NEW_LAUNCH: 'New Launch'
};

const FACING_MAP = {
  NORTH: 'North',
  SOUTH: 'South',
  EAST: 'East',
  WEST: 'West',
  NORTH_EAST: 'North-East',
  NORTH_WEST: 'North-West',
  SOUTH_EAST: 'South-East',
  SOUTH_WEST: 'South-West'
};

// Role of the account that owns the row -> the "Posted by" wording the
// filters match on (Owner / Agent / Developer).
const POSTED_BY_MAP = {
  OWNER: 'Owner (Zero Brokerage)',
  AGENT: 'Verified Agent',
  BUILDER: 'Developer / Builder',
  ADMIN: 'Posted by NCRBRIX',
  USER: 'Owner (Zero Brokerage)'
};

const BADGE_MAP = {
  OWNER: 'Direct Property Owner',
  AGENT: 'Registered Agent',
  BUILDER: 'Builder / Developer Desk',
  ADMIN: 'NCRBRIX Team',
  USER: 'Direct Property Owner'
};

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

// Prisma serialises Decimal columns as strings, so every money/area value has
// to go through this before any arithmetic or comparison.
const num = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const firstPositive = (...values) => {
  for (const value of values) {
    const n = num(value);
    if (n > 0) return n;
  }
  return 0;
};

const ordinal = (n) => {
  const abs = Math.abs(n);
  const last = abs % 10;
  const lastTwo = abs % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  if (last === 1) return `${n}st`;
  if (last === 2) return `${n}nd`;
  if (last === 3) return `${n}rd`;
  return `${n}th`;
};

const floorText = (row) => {
  const floor = row.floorNumber;
  const total = row.totalFloors;
  const hasFloor = floor !== null && floor !== undefined && Number.isFinite(Number(floor));
  const hasTotal = total !== null && total !== undefined && Number(total) > 0;
  if (hasFloor && hasTotal) {
    const label = Number(floor) === 0 ? 'Ground floor' : `${ordinal(Number(floor))} floor`;
    return `${label} of ${Number(total)} Floors`;
  }
  if (hasFloor) return Number(floor) === 0 ? 'Ground floor' : `${ordinal(Number(floor))} floor`;
  if (hasTotal) return `${Number(total)} Floors in the building`;
  return 'Not specified';
};

const postedAgo = (value) => {
  if (!value) return 'recently';
  const then = new Date(value).getTime();
  if (!Number.isFinite(then)) return 'recently';
  const mins = Math.floor((Date.now() - then) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months <= 1 ? 'a month ago' : `${months} months ago`;
};

const photosOf = (row) => {
  if (!Array.isArray(row.images)) return [];
  return [...row.images]
    .sort((a, b) => (a && a.isCover ? 0 : 1) - (b && b.isCover ? 0 : 1))
    .map((img) => (img && img.url ? img.url : null))
    .filter(Boolean);
};

const amenitiesOf = (row) => {
  if (!Array.isArray(row.amenities)) return [];
  return row.amenities
    .map((item) => {
      if (typeof item === 'string') return item;
      return item && item.name ? String(item.name) : null;
    })
    .filter(Boolean)
    // Stored as SWIMMING_POOL style constants; show them as words.
    .map((name) =>
      name
        .replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase())
    );
};

// ---------------------------------------------------------------------------
// City matching
//
// The city selector offers "Delhi NCR", but a real listing is saved with the
// city somebody actually typed -- Gurgaon, Noida, Faridabad. Without this the
// NCR selector hid every NCR listing, which on an NCR-focused site meant the
// feed was empty of real rows no matter how many were posted.
// ---------------------------------------------------------------------------

const NCR_CITIES = [
  'delhi ncr',
  'ncr',
  'delhi',
  'new delhi',
  'gurgaon',
  'gurugram',
  'noida',
  'greater noida',
  'ghaziabad',
  'faridabad',
  'sohna',
  'manesar',
  'bahadurgarh'
];

const clean = (value) => String(value === undefined || value === null ? '' : value).trim().toLowerCase();

const inNcr = (value) => {
  const city = clean(value);
  if (!city) return false;
  return NCR_CITIES.some((name) => city === name || city.includes(name));
};

export const cityMatches = (propertyCity, selectedCity) => {
  const selected = clean(selectedCity);
  if (!selected) return true;
  const city = clean(propertyCity);
  if (!city) return false;
  if (city === selected) return true;
  if (inNcr(selected) && inNcr(city)) return true;
  return city.includes(selected) || selected.includes(city);
};

// ---------------------------------------------------------------------------
// The mapper
// ---------------------------------------------------------------------------

export function normalizeApiProperty(row) {
  if (!row || typeof row !== 'object') return null;
  if (row.id === undefined || row.id === null) return null;

  // Already in UI shape (a listing this browser posted, or a sample): leave it
  // exactly as it is rather than re-deriving fields from columns it lacks.
  const alreadyUiShape =
    row.purpose &&
    row.type &&
    Array.isArray(row.images) &&
    (row.images.length === 0 || typeof row.images[0] === 'string');
  if (alreadyUiShape) return row;

  const owner = row.owner && typeof row.owner === 'object' ? row.owner : null;
  const role = clean(owner && owner.role).toUpperCase();
  const type = TYPE_MAP[row.propertyType] || clean(row.propertyType).replace(/_/g, '-');
  const price = num(row.price);
  const areaSqFt = firstPositive(
    row.superBuiltUpArea,
    row.builtUpArea,
    row.carpetArea,
    row.plotArea
  );
  const bedrooms = Number(row.bedrooms);
  const bhk = Number.isFinite(bedrooms) && bedrooms > 0
    ? `${bedrooms} BHK`
    : type === 'plot'
      ? 'Plot / Land'
      : type === 'commercial'
        ? 'Commercial'
        : '';

  return {
    id: row.id,
    title: row.title || `Listing #${row.id}`,
    description: row.description || '',
    locality: row.locality || '',
    city: row.city || '',
    address: row.address || '',
    state: row.state || '',
    price,
    // Derived from the row's own price and area -- not a market estimate.
    pricePerSqFt: areaSqFt > 0 && price > 0 ? Math.round(price / areaSqFt) : undefined,
    areaSqFt,
    bhk,
    baths: Number(row.bathrooms) > 0 ? Number(row.bathrooms) : 0,
    balconies: Number(row.balconies) > 0 ? Number(row.balconies) : 0,
    type,
    purpose: clean(row.propertyFor) === 'rent' ? 'rent' : 'buy',
    furnishing: FURNISHING_MAP[row.furnishingStatus] || '',
    facing: FACING_MAP[row.facing] || '',
    floor: floorText(row),
    possession: POSSESSION_MAP[row.propertyStatus] || '',
    postedBy: POSTED_BY_MAP[role] || '',
    postedDate: postedAgo(row.createdAt),
    // No "verified" or "featured" column exists on a property row, so both stay
    // false instead of every listing wearing a badge it did not earn.
    verified: Boolean(row.isVerified),
    featured: Boolean(row.isFeatured),
    reraApproved: Boolean(row.reraId),
    reraId: row.reraId || '',
    images: photosOf(row),
    amenities: amenitiesOf(row),
    coveredParking: Number(row.coveredParking) > 0 ? Number(row.coveredParking) : 0,
    openParking: Number(row.openParking) > 0 ? Number(row.openParking) : 0,
    createdAt: row.createdAt,
    ownerId: row.ownerId,
    contact: owner
      ? {
          name: owner.name || '',
          phone: owner.phone || '',
          email: owner.email || '',
          badge: BADGE_MAP[role] || ''
        }
      : null,
    source: 'api'
  };
}

export function normalizeApiProperties(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.map(normalizeApiProperty).filter(Boolean);
}
