// Real inventory listed by NCRBRIX itself, kept in the repo until the row
// exists in the database.
//
// Why this file is separate from src/data/mockProperties.js: the ten listings
// in INITIAL_PROPERTIES are demo content with invented owners and invented
// phone numbers, so src/data/propertyApi.js keeps them off the public feed
// unless VITE_SHOW_SAMPLE_LISTINGS=true. A genuine listing put in that array
// would be hidden by the same switch. Everything here is always on the feed,
// next to the live /api/v1/properties rows.
//
// The rule for this file: only facts the listing's owner actually supplied.
// A detail nobody gave us stays empty instead of being filled with a
// plausible-looking value — no made-up phone number, email or RERA id.

const CDN = 'https://imagecdn.99acres.com/';

const photos = (paths) => paths.map((path) => `${CDN}${path}`);

export const REAL_LISTINGS = [
  {
    id: 'ncrbrix-nd-135-01',
    title: '2 BHK Farm House in Green Beauty Farms, Sector 135 Noida',
    locality: 'Sector 135',
    city: 'Noida',
    address: 'Green Beauty Farms (Alaska Green Farms), Sector 135, Noida',
    projectName: 'Green Beauty Farms / Alaska Green Farms',
    price: 13000000, // ₹1.3 Cr+, government charges and tax extra, negotiable
    // 1008 sq yd = 9072 sq ft, so ₹13,000,000 / 9072 = ₹1,433 per sq ft
    // (the ₹12,896 per sq yd quoted by the dealer is the same number).
    pricePerSqFt: 1433,
    pricePerSqYd: 12896,
    areaSqFt: 9072,
    plotAreaSqYd: 1008,
    plotAreaSqM: 842.82,
    bhk: '2 BHK',
    bedrooms: 2,
    baths: 3,
    balconies: 1,
    type: 'villa',
    purpose: 'buy',
    furnishing: 'Fully Furnished',
    facing: 'East',
    floor: '1 Floor',
    possession: 'Ready to Move',
    postedBy: 'Verified Agent',
    postedDate: 'Oct 14, 2026',
    verified: true,
    featured: true,
    // The dealer states RERA is not available for this farm house, so no RERA
    // badge and no id.
    reraApproved: false,
    reraId: '',
    coveredParking: 0,
    openParking: 2,
    negotiable: true,
    images: photos([
      'media1/41040/1/820801615O-1787119891745.jpg',
      'media1/41040/2/820802029O-1787119923372.jpg',
      'media1/41040/1/820801393O-1787119864494.jpg',
      'media1/41040/1/820801533O-1787119890679.jpg',
      'media1/41040/1/820801459O-1787119871804.jpg',
      'media1/41040/1/820801731O-1787119898705.jpg',
      'media1/41040/1/820801763O-1787119921469.jpg',
      'media1/41040/2/820802125O-1787119964849.jpg'
    ]),
    description:
      'Ready-to-move 2 BHK furnished farm house on a 1008 sq yd (842.82 sq m / 9072 sq ft) freehold plot in Green Beauty Farms, Sector 135 Noida. East facing, single floor, with 3 bathrooms, 1 balcony and a servant room, overlooking the pool, the park, the club and the main road. The property is 1-5 years old and sold as resale. Asking ₹1.3 Cr plus government charges and tax — ₹12,896 per sq yd, negotiable — with an indicative EMI of about ₹1,03,832 a month. Furnishing included: wardrobe, bed, sofa, modular kitchen, chimney, geyser, water purifier, AC, fans and lights. Not included: dining table, microwave, fridge, stove, TV and washing machine. Two open parking spaces and full power backup. The gated farm land has wire fencing with plantation, a black carpet road from the expressway, farms facing 25-35 ft internal roads, 24x7 security and maintenance, a clubhouse, cricket ground, party lawn and swimming pools. Sector 142 and Sector 137 metro stations, J S Tomar Memorial Hospital, GM IT Park and Oxygen Business Park are all nearby. RERA registration is not available for this property.',
    amenities: [
      'Swimming Pool',
      'Clubhouse & Spa',
      '24x7 High-Tier Security',
      'Power Backup 100%',
      'Landscaped Garden',
      'Park',
      'Security Guard',
      'Visitor Parking',
      'Cricket Ground',
      'Party Lawn',
      'Vaastu Compliant',
      'High Ceiling',
      'False Ceiling Lighting',
      'Water Storage',
      'Rain Water Harvesting',
      'Bank Attached Property',
      'Servant Room',
      'Modular Kitchen'
    ],
    societyFacilities: [
      'Wire fencing with plantation',
      'Black carpet road from the expressway',
      'Farms facing 25-35 ft roads',
      '24x7 security and maintenance',
      'Clubhouse',
      'Cricket ground',
      'Party lawn',
      'Swimming pools'
    ],
    nearby: [
      'Sector 142 metro station',
      'Sector 137 metro station',
      'J S Tomar Memorial Hospital',
      'GM IT Park',
      'Oxygen Business Park'
    ],
    ownership: 'Freehold',
    transactionType: 'Resale',
    ageOfProperty: '1-5 years',
    contact: {
      name: 'Kuldeep · Global Keystone Infratech',
      // The dealer's number is not public on this listing, so it stays empty
      // and the buyer uses the callback form. Nothing is invented here.
      phone: '',
      email: '',
      badge: 'Featured Dealer · Member since Oct 2021'
    },
    // Not 'api': App.jsx treats source === 'api' as "has a database row" and
    // would try to PATCH or DELETE it against an id the backend never saw.
    source: 'curated'
  }
];

export default REAL_LISTINGS;
