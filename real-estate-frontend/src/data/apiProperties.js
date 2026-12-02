// Converts between the backend's Property rows (Prisma enums, Decimal strings)
// and the shape the UI components already use (type: 'apartment', purpose:
// 'buy', bhk: '3 BHK', images: [url]...). Nothing is invented: a field the
// database does not have stays empty.

const TYPE_TO_UI = {
  APARTMENT: 'apartment',
  BUILDER_FLOOR: 'builder-floor',
  INDEPENDENT_HOUSE: 'villa',
  VILLA: 'villa',
  PLOT: 'plot',
  AGRICULTURAL_LAND: 'plot',
  OFFICE_SPACE: 'commercial',
  SHOP: 'commercial',
  SHOWROOM: 'commercial',
  WAREHOUSE: 'commercial',
  INDUSTRIAL_SHED: 'commercial',
  OTHER: 'apartment'
};

const TYPE_TO_API = {
  apartment: 'APARTMENT',
  penthouse: 'APARTMENT',
  'builder-floor': 'BUILDER_FLOOR',
  villa: 'VILLA',
  plot: 'PLOT',
  commercial: 'OFFICE_SPACE'
};

const FURNISHING_TO_UI = {
  FULLY_FURNISHED: 'Fully Furnished',
  SEMI_FURNISHED: 'Semi-Furnished',
  UNFURNISHED: 'Unfurnished'
};
const FURNISHING_TO_API = {
  'Fully Furnished': 'FULLY_FURNISHED',
  'Semi-Furnished': 'SEMI_FURNISHED',
  Unfurnished: 'UNFURNISHED'
};

const FACING_TO_UI = {
  NORTH: 'North',
  SOUTH: 'South',
  EAST: 'East',
  WEST: 'West',
  NORTH_EAST: 'North-East',
  NORTH_WEST: 'North-West',
  SOUTH_EAST: 'South-East',
  SOUTH_WEST: 'South-West'
};
const FACING_TO_API = Object.fromEntries(
  Object.entries(FACING_TO_UI).map(([api, ui]) => [ui, api])
);

const STATUS_TO_UI = {
  READY_TO_MOVE: 'Ready to Move',
  UNDER_CONSTRUCTION: 'Under Construction',
  NEW_LAUNCH: 'New Launch'
};

const CITY_STATE = {
  'Delhi NCR': 'Delhi',
  Delhi: 'Delhi',
  'New Delhi': 'Delhi',
  Gurgaon: 'Haryana',
  Gurugram: 'Haryana',
  Faridabad: 'Haryana',
  Sohna: 'Haryana',
  Manesar: 'Haryana',
  Bahadurgarh: 'Haryana',
  Noida: 'Uttar Pradesh',
  'Greater Noida': 'Uttar Pradesh',
  Ghaziabad: 'Uttar Pradesh'
};

const ROLE_LABEL = {
  OWNER: 'Owner (Zero Brokerage)',
  AGENT: 'Verified Agent',
  BUILDER: 'Developer / Builder',
  ADMIN: 'Owner (Zero Brokerage)',
  USER: 'Owner (Zero Brokerage)'
};

const NO_PHOTO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="100%" height="100%" fill="#e2e8f0"/><text x="50%" y="50%" fill="#64748b" font-family="sans-serif" font-size="42" text-anchor="middle">No photo yet</text></svg>'
  );

const num = (v) => (v === null || v === undefined || v === '' ? 0 : Number(v) || 0);

const timeAgo = (iso) => {
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return '';
  const mins = Math.max(0, Math.round((Date.now() - t) / 60000));
  if (mins < 2) return 'Just Now';
  if (mins < 60) return `${mins} mins ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hours ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? '1 day ago' : `${days} days ago`;
};

const bhkLabel = (bedrooms) => {
  const n = Number(bedrooms);
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n === 1) return '1 RK / 1 BHK';
  if (n >= 5) return '5+ BHK';
  return `${n} BHK`;
};

export function apiToUi(row) {
  const images = Array.isArray(row.images)
    ? row.images.map((img) => (typeof img === 'string' ? img : img && img.url)).filter(Boolean)
    : [];
  const area = num(row.superBuiltUpArea) || num(row.builtUpArea) || num(row.carpetArea) || num(row.plotArea);
  const price = num(row.price);
  const owner = row.owner || {};
  const floorNumber = row.floorNumber;
  const totalFloors = row.totalFloors;

  return {
    id: String(row.id),
    title: row.title,
    locality: row.locality,
    city: row.city,
    address: row.address,
    price,
    pricePerSqFt: area > 0 ? Math.round(price / area) : 0,
    maintenanceFee: num(row.maintenanceFee),
    bookingAmount: num(row.bookingAmount),
    areaSqFt: area,
    carpetAreaSqFt: num(row.carpetArea),
    bhk: bhkLabel(row.bedrooms),
    bedrooms: num(row.bedrooms),
    baths: num(row.bathrooms),
    balconies: num(row.balconies),
    type: TYPE_TO_UI[row.propertyType] || 'apartment',
    purpose: row.propertyFor === 'RENT' ? 'rent' : 'buy',
    furnishing: FURNISHING_TO_UI[row.furnishingStatus] || '',
    facing: FACING_TO_UI[row.facing] || '',
    floor:
      floorNumber !== null && floorNumber !== undefined && totalFloors
        ? `${floorNumber} of ${totalFloors} Floors`
        : '',
    floorNumber: floorNumber ?? 0,
    totalFloors: totalFloors ?? 0,
    possession: STATUS_TO_UI[row.propertyStatus] || '',
    coveredParking: num(row.coveredParking),
    openParking: num(row.openParking),
    postedBy: ROLE_LABEL[owner.role] || ROLE_LABEL.OWNER,
    postedDate: timeAgo(row.createdAt),
    verified: false,
    reraApproved: Boolean(row.reraId),
    reraId: row.reraId || '',
    featured: false,
    images: images.length ? images : [NO_PHOTO],
    description: row.description || '',
    amenities: Array.isArray(row.amenities) ? row.amenities.map((a) => a.name || a).filter(Boolean) : [],
    contact: {
      name: owner.name || 'Property Owner',
      phone: owner.phone || '',
      email: owner.email || '',
      badge: owner.companyName || ''
    },
    ownerId: row.ownerId,
    source: 'api'
  };
}

// Post Property form -> POST /api/v1/properties body
export function formToApiBody(form) {
  const propertyType = TYPE_TO_API[form.type] || 'APARTMENT';
  const isLand = propertyType === 'PLOT' || propertyType === 'AGRICULTURAL_LAND';
  const isHome = ['APARTMENT', 'BUILDER_FLOOR', 'VILLA', 'INDEPENDENT_HOUSE'].includes(propertyType);
  const area = Number(form.areaSqFt) || 0;
  const title =
    (form.title || '').trim() ||
    `${form.bhk} ${form.type} in ${form.locality || form.city}`.replace(/\s+/g, ' ');

  const body = {
    title: title.length >= 10 ? title : `${title} for ${form.purpose === 'rent' ? 'rent' : 'sale'}`,
    propertyFor: form.purpose === 'buy' ? 'SALE' : 'RENT',
    propertyType,
    price: Number(form.price),
    address: (form.address || `${form.locality}, ${form.city}`).trim(),
    locality: form.locality.trim(),
    city: form.city,
    state: CITY_STATE[form.city] || 'India',
    coveredParking: Number(form.coveredParking) || 0,
    openParking: Number(form.openParking) || 0
  };

  const description = (form.description || '').trim();
  if (description) body.description = description;
  if (Number(form.maintenanceFee) > 0) body.maintenanceFee = Number(form.maintenanceFee);
  if (Number(form.bookingAmount) > 0) body.bookingAmount = Number(form.bookingAmount);

  if (isLand) {
    body.plotArea = area;
  } else {
    if (area > 0) body.superBuiltUpArea = area;
    if (Number(form.carpetAreaSqFt) > 0) body.carpetArea = Number(form.carpetAreaSqFt);
    if (Number(form.floorNumber) >= 0) body.floorNumber = Number(form.floorNumber);
    if (Number(form.totalFloors) > 0) body.totalFloors = Number(form.totalFloors);
    if (FURNISHING_TO_API[form.furnishing]) body.furnishingStatus = FURNISHING_TO_API[form.furnishing];
    if (Number(form.balconies) >= 0) body.balconies = Number(form.balconies) || 0;
  }
  if (isHome) {
    body.bedrooms = Math.max(1, Number(form.bedrooms) || parseInt(form.bhk, 10) || 1);
    body.bathrooms = Math.max(1, Number(form.baths) || 1);
  }
  if (FACING_TO_API[form.facing] && !isLand) body.facing = FACING_TO_API[form.facing];
  if (/under construction/i.test(form.possession || '')) body.propertyStatus = 'UNDER_CONSTRUCTION';
  else if (form.possession) body.propertyStatus = 'READY_TO_MOVE';
  if (form.reraApproved && form.reraId) body.reraId = String(form.reraId).slice(0, 100);
  return body;
}

// Edit modal -> PATCH body (propertyType / propertyFor cannot change)
export function uiToApiPatch(prop) {
  const payload = {
    title: prop.title,
    locality: prop.locality,
    city: prop.city,
    price: Number(prop.price) || 0
  };
  if (prop.description) payload.description = prop.description;
  if (Number(prop.areaSqFt) > 0) {
    if (prop.type === 'plot') payload.plotArea = Number(prop.areaSqFt);
    else payload.superBuiltUpArea = Number(prop.areaSqFt);
  }
  if (prop.type !== 'plot') {
    const bedrooms = parseInt(String(prop.bhk), 10);
    if (Number.isFinite(bedrooms) && bedrooms > 0) payload.bedrooms = bedrooms;
    if (Number(prop.baths) > 0) payload.bathrooms = Number(prop.baths);
    if (Number(prop.balconies) >= 0) payload.balconies = Number(prop.balconies) || 0;
    if (FURNISHING_TO_API[prop.furnishing]) payload.furnishingStatus = FURNISHING_TO_API[prop.furnishing];
  }
  if (prop.reraId) payload.reraId = prop.reraId;
  return payload;
}
