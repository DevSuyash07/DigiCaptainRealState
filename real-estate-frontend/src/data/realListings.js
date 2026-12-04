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
  },

  // -------------------------------------------------------------------------
  // Residential plot, NRI City, Greater Noida
  //
  // On the source listing the label "RERA" carried the value "102.2% (3Y)",
  // which is not a registration number, and no RERA id was supplied anywhere.
  // So reraApproved stays false and the card claims no RERA badge.
  // -------------------------------------------------------------------------
  {
    id: 'ncrbrix-gn-nri-city-02',
    title: 'Residential Plot 300 Sq Yd in NRI City, Greater Noida',
    locality: 'NRI City',
    city: 'Greater Noida',
    address: 'NRI City, Greater Noida',
    price: 41500000, // ₹4.15 Cr+, government charges and tax extra, brokerage applies
    // 300 sq yd = 2700 sq ft, so ₹41,500,000 / 2700 = ₹15,370 per sq ft.
    // The dealer quotes ₹1.65 L per sq m, which is the same number
    // (₹165,000 x 250.84 sq m = ₹4.14 Cr).
    pricePerSqFt: 15370,
    pricePerSqYd: 138333,
    pricePerSqM: 165000,
    areaSqFt: 2700,
    plotAreaSqYd: 300,
    plotAreaSqM: 250.84,
    bhk: 'Plot / Land',
    baths: 0,
    balconies: 0,
    type: 'plot',
    purpose: 'buy',
    furnishing: 'Unfurnished',
    facing: 'East',
    floor: 'Leasehold land · up to 3 floors permissible (FAR)',
    possession: 'Available Immediately',
    postedBy: 'Verified Agent',
    postedDate: 'Nov 22, 2026',
    // Nothing in the dealer's listing marks this as a verified property, so no
    // verified badge. It is featured because it is NCRBRIX's own inventory.
    verified: false,
    featured: true,
    reraApproved: false,
    reraId: '',
    coveredParking: 0,
    openParking: 0,
    negotiable: false,
    plotDimensions: '75.00 ft x 36.00 ft (22.86 m x 10.97 m)',
    openSides: 1,
    facingRoadWidth: '39.4 ft (12.01 m)',
    permissibleFloors: 3,
    images: photos([
      'media1/40045/11/800911141O-1784808544765.jpg',
      'media1/40045/11/800911145O-1784808518088.jpg',
      'media1/40045/11/800911143O-1784808510057.jpg'
    ]),
    description:
      '300 sq yd (250.84 sq m / 2700 sq ft) completion plot for sale in NRI City, Greater Noida. The plot measures 75.00 ft x 36.00 ft (22.86 m x 10.97 m), faces East with one open side, and fronts a 39.4 ft (12.01 m) road. Leasehold and approved by GNIDA as stated by the dealer, inside a gated society with a boundary wall already in place, and up to 3 floors are permissible under the applicable FAR. Construction of room(s) already exists on the plot and possession is immediate. Asking ₹4.15 Cr plus government charges and tax, brokerage applies — ₹1.65 L per sq m, an indicative EMI of about ₹3,31,462 a month. Noida International Airport at Jewar is roughly 40 km away via the Yamuna Expressway. Pari Chowk and the Alpha 1 and Knowledge Park II metro stations, NIMT, Yatharth, Kailash, Green City and Astha hospitals, Wipro Knowledge Park, Globus IT Park, Amity University, NIET and IEC College are all in the surrounding area. Registry records show 1 transaction in this pocket over the last 3 years at an average of ₹5,240 per sq ft. No RERA registration number was supplied for this plot.',
    amenities: [
      'Gated Society',
      'Boundary Wall',
      'Up to 3 Floors Permissible (FAR)',
      'Bank Attached Property'
    ],
    societyFacilities: [
      'Gated society',
      'Boundary wall available',
      'Facing a 39.4 ft road',
      'One open side'
    ],
    nearby: [
      'Pari Chowk',
      'Alpha 1 metro station',
      'Knowledge Park II metro station',
      'Noida International Airport, Jewar (~40 km via Yamuna Expressway)',
      'NIMT Hospital',
      'Yatharth Hospital',
      'Kailash Hospital',
      'Green City Hospital',
      'Astha Hospital',
      'Wipro Knowledge Park',
      'Globus IT Park',
      'Amity University',
      'NIET',
      'IEC College'
    ],
    ownership: 'Leasehold · GNIDA approved (as stated by the dealer)',
    contact: {
      name: 'Shivam Baweja · Greno Estates',
      // The dealer's number is not public on this listing, so it stays empty
      // and the buyer uses the callback form. Nothing is invented here.
      phone: '',
      email: '',
      badge: 'Dealer · 98 listings, 11 verified · grenoestates.com'
    },
    source: 'curated'
  },

  // -------------------------------------------------------------------------
  // 4 BHK flat, Prateek Fedora, Sector 61 Noida
  //
  // The dealer states that the project and the dealership are both RERA
  // registered, but gave no registration number. reraApproved therefore stays
  // false -- the fact is recorded in societyFacilities instead of being turned
  // into a badge with no id behind it.
  // -------------------------------------------------------------------------
  {
    id: 'ncrbrix-nd-61-03',
    title: '4 BHK Flat in Prateek Fedora, Sector 61 Noida',
    locality: 'Sector 61',
    city: 'Noida',
    address: 'Prateek Fedora, Sector 61, Noida',
    projectName: 'Prateek Fedora',
    price: 30000000, // ₹3 Cr+, government charges and tax extra, brokerage applies
    // ₹30,000,000 / 2094 sq ft = ₹14,326 per sq ft, the rate the dealer quotes.
    pricePerSqFt: 14326,
    areaSqFt: 2094, // super built-up
    areaSqM: 194.54,
    bhk: '4 BHK',
    bedrooms: 4,
    baths: 4,
    balconies: 3, // listed as 3+
    type: 'apartment',
    purpose: 'buy',
    furnishing: 'Semi-Furnished',
    facing: 'East',
    floor: '7th of 15 Floors',
    possession: 'Ready to Move',
    postedBy: 'Verified Agent',
    postedDate: 'Nov 27, 2026',
    verified: false,
    featured: true,
    reraApproved: false,
    reraId: '',
    coveredParking: 1,
    openParking: 1,
    negotiable: true,
    openSides: 3,
    images: photos([
      'media1/44506/6/890126567O-1795764030596.jpg',
      'media1/44506/6/890126615O-1795764029448.jpg',
      'media1/44506/6/890126569O-1795764027746.jpg',
      'media1/44506/6/890126591O-1795764027055.jpg',
      'media1/44506/6/890126623O-1795764030841.jpg',
      'media1/44506/6/890126629O-1795764036438.jpg',
      'media1/44506/6/890126641O-1795764026197.jpg',
      'media1/44506/6/890126637O-1795764034381.jpg',
      'media1/44506/6/890126599O-1795764031181.jpg',
      'media1/44506/6/890126643O-1795764039969.jpg'
    ]),
    description:
      '4 BHK flat of 2094 sq ft super built-up area (194.54 sq m) on the 7th floor of 15 in Prateek Fedora, Sector 61 Noida. Four bedrooms, four bathrooms, three or more balconies and a servant room, East facing with three open sides, overlooking the park, the pool, the club and the main road. Complete woodwork throughout, sun and park facing, and recently renovated. Semi-furnished with 4 wardrobes, fans, 2 geysers, lights, a chimney and a modular kitchen, on marble flooring. One covered and one open parking space with full power backup. Leasehold ownership. Asking ₹3 Cr plus government charges and tax, brokerage applies — ₹14,326 per sq ft, negotiable — with an indicative EMI of about ₹2,39,611 a month. Prateek Fedora is a Prateek Group project of 3 towers and 252 units across 15 floors with 2, 3 and 4 BHK apartments, possession given in 2012, and carries a resident rating of 3.8 from 10 reviews. Sector 61 metro station is close by, along with Shopprix Mall, NH-9, JSS Public School, Shobhit University, Fortis Hospital, Radisson Noida, Noida Golf Course, Noida Stadium and Great India Place. Registry records show 23 transactions in this project over the last 3 years at an average of ₹9,484 per sq ft. The dealer states the project is RERA registered but supplied no registration number.',
    amenities: [
      'Swimming Pool',
      'Clubhouse & Spa',
      'Power Backup 100%',
      'Covered Car Parking',
      'Park',
      'Modular Kitchen',
      'Servant Room',
      'Marble Flooring',
      'Chimney',
      'Recently Renovated'
    ],
    societyFacilities: [
      '3 towers, 252 units, 15 floors',
      '2, 3 and 4 BHK apartments',
      'Possession given in 2012, built by Prateek Group',
      'RERA-registered project (registration number not supplied)',
      'Resident rating 3.8 from 10 reviews'
    ],
    nearby: [
      'Sector 61 metro station',
      'Shopprix Mall',
      'NH-9',
      'JSS Public School',
      'Shobhit University',
      'Fortis Hospital',
      'Radisson Noida',
      'Noida Golf Course',
      'Noida Stadium',
      'Great India Place'
    ],
    ownership: 'Leasehold',
    contact: {
      name: 'Ravi Mishra · Mishra Properties',
      phone: '',
      email: '',
      badge: 'RERA-registered dealer · 28 listings, 5 verified'
    },
    source: 'curated'
  },

  // -------------------------------------------------------------------------
  // Residential plot, Delta 3, Greater Noida
  //
  // Same as the NRI City plot: the source's "RERA" label carried "36.3% (3Y)",
  // not a registration number, so no RERA badge is claimed.
  // -------------------------------------------------------------------------
  {
    id: 'ncrbrix-gn-delta-3-04',
    title: 'Residential Plot 450 Sq M in Delta 3, Greater Noida',
    locality: 'Delta 3',
    city: 'Greater Noida',
    address: 'Delta 3, Greater Noida',
    price: 60000000, // ₹6 Cr+, government charges and tax extra, brokerage applies
    // 450 sq m = 4843.76 sq ft, so ₹60,000,000 / 4843.76 = ₹12,388 per sq ft.
    // The dealer's ₹1.33 L per sq m is the same number
    // (₹133,000 x 450 sq m = ₹5.99 Cr).
    pricePerSqFt: 12388,
    pricePerSqYd: 111524,
    pricePerSqM: 133000,
    areaSqFt: 4844,
    plotAreaSqM: 450,
    plotAreaSqYd: 538,
    bhk: 'Plot / Land',
    baths: 0,
    balconies: 0,
    type: 'plot',
    purpose: 'buy',
    furnishing: 'Unfurnished',
    facing: 'South-East',
    floor: 'Leasehold land · up to 3 floors permissible (FAR)',
    possession: 'Available Immediately',
    postedBy: 'Verified Agent',
    postedDate: 'Nov 22, 2026',
    verified: false,
    featured: true,
    reraApproved: false,
    reraId: '',
    coveredParking: 0,
    openParking: 0,
    negotiable: false,
    plotDimensions: '98.43 ft x 49.22 ft (30.00 m x 15.00 m)',
    openSides: 1,
    facingRoadWidth: '39.4 ft (12.01 m)',
    permissibleFloors: 3,
    images: photos([
      'media1/40044/4/800884735O-1784814894482.jpg',
      'media1/40036/13/800733681O-1784797633381.jpg',
      'media1/40036/13/800733691O-1784797639688.jpg',
      'media1/40036/13/800733667O-1784797630927.jpg'
    ]),
    description:
      '450 sq m (538 sq yd / 4843.76 sq ft) completion plot for sale in Delta-3, Greater Noida. The plot measures 98.43 ft x 49.22 ft (30.00 m x 15.00 m), faces South-East with one open side, and fronts a 39.4 ft (12.01 m) road. Leasehold and approved by GNIDA as stated by the dealer, inside a gated society with a boundary wall already in place, and up to 3 floors are permissible under the applicable FAR. Construction of room(s) already exists on the plot and possession is immediate. Asking ₹6 Cr plus government charges and tax, brokerage applies — ₹1.33 L per sq m, an indicative EMI of about ₹4,79,222 a month. Sai Temple, Roshan Hospital, Green City Hospital and Astha Hospital are nearby, along with Wipro Knowledge Park, Globus IT Park, ICICI Bank and IEC College. No RERA registration number was supplied for this plot.',
    amenities: [
      'Gated Society',
      'Boundary Wall',
      'Up to 3 Floors Permissible (FAR)',
      'Bank Attached Property'
    ],
    societyFacilities: [
      'Gated society',
      'Boundary wall available',
      'Facing a 39.4 ft road',
      'One open side'
    ],
    nearby: [
      'Sai Temple',
      'Roshan Hospital',
      'Green City Hospital',
      'Astha Hospital',
      'Wipro Knowledge Park',
      'Globus IT Park',
      'ICICI Bank',
      'IEC College'
    ],
    ownership: 'Leasehold · GNIDA approved (as stated by the dealer)',
    contact: {
      name: 'Shivam Baweja · Greno Estates',
      phone: '',
      email: '',
      badge: 'Dealer · 98 listings, 11 verified · grenoestates.com'
    },
    source: 'curated'
  }
];

export default REAL_LISTINGS;
