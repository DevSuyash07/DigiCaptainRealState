// ---------------------------------------------------------------------------
// City landing pages (NCR only)
//
// One entry per SEO landing page: /properties-in-<city>. Each entry carries
// everything the page renders -- the H1, the short intro, the locality chips,
// the long-form SEO copy at the bottom -- plus the meta title/description the
// document head gets, so a page is content + head in one place.
//
// The site is deliberately NCR-only, so this list is the whole set: Delhi,
// Noida, Greater Noida, Gurugram, Faridabad, Ghaziabad.
// ---------------------------------------------------------------------------

const clean = (value) =>
  String(value === undefined || value === null ? '' : value).trim().toLowerCase();

export const CITY_PAGES = [
  {
    slug: 'properties-in-delhi',
    cityKey: 'delhi',
    cityName: 'Delhi',
    // The value the collection filter / city dropdown understands.
    filterCity: 'Delhi',
    metaTitle: 'Properties in Delhi | Flats & Houses for Sale | NCRBRIX',
    metaDescription:
      'Find verified properties in Delhi on NCRBRIX. Browse flats, builder floors and houses for sale or rent with photos, prices and owner contact.',
    h1: 'Properties in Delhi',
    intro:
      'Browse verified properties in Delhi across South Delhi, Dwarka, Rohini, Janakpuri and the city centre. Every listing on NCRBRIX carries photos, an asking price, carpet area and a direct line to the owner, agent or builder who posted it.',
    highlights: [
      'Builder floors, apartments & independent houses',
      'Owner and verified-agent listings side by side',
      'Metro-connected colonies across all four zones',
      'Filter by budget, BHK, furnishing and possession',
    ],
    localities: [
      'Dwarka',
      'Saket',
      'Vasant Kunj',
      'Rohini',
      'Janakpuri',
      'Greater Kailash',
      'Pitampura',
      'Mayur Vihar',
      'Lajpat Nagar',
      'Chattarpur',
    ],
    localityKeywords: [
      'delhi',
      'new delhi',
      'dwarka',
      'saket',
      'vasant kunj',
      'rohini',
      'janakpuri',
      'greater kailash',
      'pitampura',
      'mayur vihar',
      'lajpat nagar',
      'chattarpur',
      'punjabi bagh',
      'uttam nagar',
      'najafgarh',
      'karol bagh',
      'south delhi',
      'paschim vihar',
    ],
    seoSections: [
      {
        heading: 'Buying a property in Delhi',
        body:
          'Delhi is the oldest and densest housing market in the National Capital Region, and that shows in what is on offer. Most of what comes up for sale inside the city is a builder floor or an independent house in an established colony rather than a new high-rise, which means ready possession, a clear neighbourhood character and almost no waiting for construction. South and South-West Delhi carry the premium end, while North and West Delhi colonies and the Dwarka sub-city are where mid-budget buyers find the most room to negotiate.',
      },
      {
        heading: 'Localities worth shortlisting',
        body:
          'Dwarka remains the most planned part of the city, with wide roads, its own Blue Line metro corridor and a large stock of society flats. Saket, Vasant Kunj and Greater Kailash sit close to the city’s biggest office and retail clusters. Rohini, Pitampura, Janakpuri and Paschim Vihar offer solid, well-serviced West and North Delhi addresses, and Mayur Vihar and Lajpat Nagar are the usual choices for buyers who want to stay close to the centre without paying South Delhi rates.',
      },
      {
        heading: 'Renting in Delhi',
        body:
          'Rental demand in Delhi is driven by students, government and corporate transfers, and families moving between zones. Expect shorter notice periods and more furnished options near the metro. Use the purpose tabs above to switch between properties for sale and properties available on rent, then narrow the list by BHK, furnishing and monthly budget.',
      },
      {
        heading: 'How NCRBRIX helps',
        body:
          'Every listing you see on this page comes from the NCRBRIX database, posted by an owner, a verified agent or a developer. Nothing is stitched together from scraped data. Use the filters on the left to narrow by budget, bedrooms, property type, possession status, furnishing and amenities, shortlist what fits, and contact the lister directly without a brokerage layer in between.',
      },
    ],
    faqs: [
      {
        q: 'Is it better to buy a builder floor or a society flat in Delhi?',
        a: 'A builder floor usually gives you more carpet area for the money and no monthly maintenance, while a society flat gives you security, parking, lifts and shared amenities. Filter by property type above to compare both in the same locality.',
      },
      {
        q: 'Which parts of Delhi are best connected by metro?',
        a: 'Dwarka, Rohini, Janakpuri, Pitampura, Mayur Vihar and Lajpat Nagar all sit on or beside major metro corridors, which is why they hold both resale and rental demand.',
      },
      {
        q: 'Can I contact the owner directly?',
        a: 'Yes. Open any listing and use the contact option on the detail page to reach whoever posted it, including owner-posted zero-brokerage listings.',
      },
    ],
  },
  {
    slug: 'properties-in-noida',
    cityKey: 'noida',
    cityName: 'Noida',
    filterCity: 'Noida',
    metaTitle: 'Properties in Noida | Flats & Apartments | NCRBRIX',
    metaDescription:
      'Explore verified properties in Noida on NCRBRIX. Compare flats, villas and offices along the Noida Expressway with prices and owner contacts.',
    h1: 'Properties in Noida',
    intro:
      'Search verified properties in Noida, from high-rise apartments along the Noida Expressway to builder floors and plots in the older sectors. Filter by sector, budget and configuration, and reach the owner or agent behind each listing directly.',
    highlights: [
      'Expressway high-rises and older low-density sectors',
      'RERA-registered projects flagged on the listing card',
      'Strong metro and expressway connectivity',
      'Residential plus commercial and office space',
    ],
    localities: [
      'Noida Expressway',
      'Sector 150',
      'Sector 137',
      'Sector 128',
      'Sector 62',
      'Sector 18',
      'Sector 50',
      'Sector 75',
    ],
    localityKeywords: ['noida', 'noida expressway'],
    seoSections: [
      {
        heading: 'Why buyers look at Noida',
        body:
          'Noida is a planned city laid out in numbered sectors, and that grid is the single most useful thing to understand before you shortlist. The low-numbered sectors near the Delhi border are older, greener and largely built out, with independent houses and mid-rise societies. The higher sectors along the Noida–Greater Noida Expressway are where almost all of the new high-rise supply sits, with larger towers, bigger clubhouses and more open space per project.',
      },
      {
        heading: 'Sectors and corridors that matter',
        body:
          'The Noida Expressway corridor — Sectors 128, 137, 143, 150 and around — is the city’s premium residential belt, and Sector 150 in particular is known for its low ground coverage and sports-led layouts. Sectors 50, 61, 62 and 75 remain the practical mid-budget choices with established markets, schools and metro access. Sector 18 and the Film City side carry the office and retail density that keeps rental demand steady.',
      },
      {
        heading: 'Connectivity and infrastructure',
        body:
          'Noida is served by both the Blue Line and the Aqua Line metro, the DND Flyway and the Noida–Greater Noida Expressway, which puts most sectors within a comfortable drive of South and East Delhi. Work on the broader NCR road network, along with the airport coming up at Jewar to the south-east, is the main reason buyers keep looking at this corridor rather than only at Delhi.',
      },
      {
        heading: 'Searching this page',
        body:
          'The listings above are live NCRBRIX records for Noida. Use the left sidebar to set a budget band, pick 2, 3 or 4 BHK, restrict to ready-to-move or under-construction inventory, or show only owner-posted and RERA-approved properties. Switch the purpose tab to move between buying, renting, commercial space and plots.',
      },
    ],
    faqs: [
      {
        q: 'Which sectors in Noida have the newest apartments?',
        a: 'The higher-numbered sectors along the Noida Expressway, broadly Sector 128 through Sector 150, hold most of the recent high-rise launches and newer ready-to-move towers.',
      },
      {
        q: 'Is Noida good for rental income?',
        a: 'Office clusters in Sector 18, 62, 125 and the Expressway belt keep tenant demand steady, which is why investors usually compare rental yield across those sectors before buying.',
      },
      {
        q: 'How do I see only verified listings?',
        a: 'Tick the verification filters in the sidebar to limit results to verified and RERA-approved listings, or to owner-posted properties with no brokerage.',
      },
    ],
  },
  {
    slug: 'properties-in-greater-noida',
    cityKey: 'greater-noida',
    cityName: 'Greater Noida',
    filterCity: 'Greater Noida',
    metaTitle: 'Properties in Greater Noida | Flats & Plots | NCRBRIX',
    metaDescription:
      'Find verified properties in Greater Noida and Noida Extension on NCRBRIX: flats, plots and villas near Pari Chowk, with prices and owner contacts.',
    h1: 'Properties in Greater Noida',
    intro:
      'Browse verified properties in Greater Noida, Greater Noida West and the Noida Extension belt. This is the NCR market where a larger flat or an independent plot is still within reach, with the Jewar airport corridor to the south-east.',
    highlights: [
      'Bigger carpet area for the same budget',
      'Plots and villas alongside high-rise societies',
      'Yamuna Expressway and Jewar airport corridor',
      'Aqua Line metro to Noida and onward to Delhi',
    ],
    localities: [
      'Noida Extension',
      'Greater Noida West',
      'Pari Chowk',
      'Knowledge Park',
      'Techzone 4',
      'Gaur City',
      'Alpha & Beta sectors',
      'Yamuna Expressway',
    ],
    localityKeywords: [
      'greater noida',
      'greater noida west',
      'noida extension',
      'pari chowk',
      'knowledge park',
      'techzone',
      'gaur city',
      'yamuna expressway',
      'jewar',
    ],
    seoSections: [
      {
        heading: 'What Greater Noida offers',
        body:
          'Greater Noida was planned later and more generously than its neighbours, and it shows in the width of the roads and the amount of green between projects. For buyers the practical consequence is space: the same budget that buys a compact flat in Gurugram or South Delhi typically buys a noticeably larger home here, and plotted development is still a realistic option rather than a rarity.',
      },
      {
        heading: 'Greater Noida West and the Extension belt',
        body:
          'Greater Noida West, still widely called Noida Extension, is the busiest part of this market. Townships around Gaur City, Techzone 4 and the Bisrakh road hold large volumes of two and three BHK supply, much of it ready to move. Further in, the Alpha, Beta, Gamma and Omicron sectors and the Pari Chowk area form the older, institutional core, close to Knowledge Park’s universities.',
      },
      {
        heading: 'The airport and expressway factor',
        body:
          'Two corridors shape demand here: the Yamuna Expressway running south towards Agra, and the airport under development at Jewar. Both put the southern sectors of Greater Noida within reach of infrastructure that did not exist when the city was planned, and both are the reason long-horizon buyers and plot investors keep returning to this market.',
      },
      {
        heading: 'Before you shortlist',
        body:
          'Check possession status and RERA registration on each listing card, and use the amenities and furnishing filters to compare societies fairly. Everything above is a live NCRBRIX record for Greater Noida, so you can shortlist and contact the lister without a middle layer.',
      },
    ],
    faqs: [
      {
        q: 'Is Greater Noida West the same as Noida Extension?',
        a: 'Yes. Greater Noida West is the official name and Noida Extension is the name the market uses; both refer to the same belt of townships north-west of Greater Noida.',
      },
      {
        q: 'Can I buy a plot in Greater Noida?',
        a: 'Plotted and residential land listings do come up here more often than elsewhere in NCR. Use the Plots tab or the Residential Land property type filter to see only those.',
      },
      {
        q: 'How is Greater Noida connected to Delhi?',
        a: 'The Aqua Line metro links it to Noida, where you can change for the Blue Line, and the Noida–Greater Noida Expressway connects by road via the DND Flyway.',
      },
    ],
  },
  {
    slug: 'properties-in-gurugram',
    cityKey: 'gurgaon',
    cityName: 'Gurugram',
    // Listings and the city dropdown still use "Gurgaon".
    filterCity: 'Gurgaon',
    metaTitle: 'Properties in Gurugram | Flats & Villas | NCRBRIX',
    metaDescription:
      'Browse verified properties in Gurugram on NCRBRIX. Compare flats, villas and offices on Golf Course Road and Dwarka Expressway with owner contacts.',
    h1: 'Properties in Gurugram',
    intro:
      'Search verified properties in Gurugram, from Golf Course Road and Golf Course Extension to the Dwarka Expressway and New Gurugram sectors. Compare asking price, carpet area and possession, then contact the lister directly.',
    highlights: [
      'Golf Course Road, SPR and Dwarka Expressway stock',
      'Luxury high-rises, villas and builder floors',
      'NCR’s largest office and co-working base',
      'Rapid Metro and NH-48 connectivity',
    ],
    localities: [
      'Golf Course Road',
      'Golf Course Extension',
      'Dwarka Expressway',
      'Sohna Road',
      'DLF Phase 1–5',
      'Sushant Lok',
      'New Gurugram',
      'Southern Peripheral Road',
    ],
    localityKeywords: [
      'gurgaon',
      'gurugram',
      'dwarka expressway',
      'golf course road',
      'golf course extension',
      'sohna road',
      'sushant lok',
      'dlf phase',
      'new gurugram',
      'new gurgaon',
      'cyber city',
      'cyber hub',
      'udyog vihar',
      'palam vihar',
      'nirvana country',
      'southern peripheral road',
      'manesar',
    ],
    seoSections: [
      {
        heading: 'The Gurugram market in short',
        body:
          'Gurugram is the most corporate of the NCR markets and the most clearly tiered. The old Golf Course Road spine carries the established premium addresses, Golf Course Extension and the Southern Peripheral Road hold the newer luxury launches, and the Dwarka Expressway sectors are where the bulk of current supply and construction activity sits. New Gurugram, roughly Sectors 80 to 95 along NH-48, is the mid-budget end with large township projects.',
      },
      {
        heading: 'Choosing a corridor',
        body:
          'If the daily commute is to Cyber City or Udyog Vihar, the DLF phases, Sushant Lok and Golf Course Road keep that drive short. If value per square foot matters more, the Dwarka Expressway and New Gurugram sectors offer newer buildings at lower rates, with the trade-off being a longer run into the older office belt. Sohna Road sits in between and has the deepest rental market in the city.',
      },
      {
        heading: 'Villas, floors and plots',
        body:
          'Beyond apartments, Gurugram has an unusually wide spread of independent formats: low-rise builder floors in the DLF and Sushant Lok phases, gated villa and plotted communities along SPR and Sohna Road, and commercial and office inventory close to the expressway. Switch property type in the sidebar to compare these against high-rise options at the same budget.',
      },
      {
        heading: 'Using the filters above',
        body:
          'Every result on this page is a live NCRBRIX listing in Gurugram. Set your budget band, pick a configuration, restrict to ready-to-move or RERA-approved projects, and shortlist what fits. Owner-posted listings are marked, so zero-brokerage options are easy to isolate.',
      },
    ],
    faqs: [
      {
        q: 'Is Gurgaon the same as Gurugram?',
        a: 'Yes, Gurugram is the official name of the city and Gurgaon is the older name still used in everyday conversation and in many listings.',
      },
      {
        q: 'Which Gurugram corridor is best for a new apartment?',
        a: 'Most of the newest apartment supply is on the Dwarka Expressway and Golf Course Extension / SPR sectors, while New Gurugram along NH-48 is the mid-budget alternative.',
      },
      {
        q: 'Are there zero-brokerage listings in Gurugram?',
        a: 'Yes. Use the posted-by filter to show only owner-posted listings, which carry no brokerage.',
      },
    ],
  },
  {
    slug: 'properties-in-faridabad',
    cityKey: 'faridabad',
    cityName: 'Faridabad',
    filterCity: 'Faridabad',
    metaTitle: 'Properties in Faridabad | Flats & Houses | NCRBRIX',
    metaDescription:
      'Find verified properties in Faridabad on NCRBRIX: flats, builder floors and plots in Neharpar and Greater Faridabad, with prices and owner contacts.',
    h1: 'Properties in Faridabad',
    intro:
      'Browse verified properties in Faridabad, from the established old sectors along the Mathura Road spine to the newer Neharpar and Greater Faridabad belt. Compare budget, area and possession, and contact the lister directly.',
    highlights: [
      'Among the most affordable NCR entry points',
      'Violet Line metro along the Mathura Road spine',
      'Greater Faridabad / Neharpar new supply',
      'Independent houses, floors and society flats',
    ],
    localities: [
      'Neharpar',
      'Greater Faridabad',
      'Sector 21',
      'Surajkund',
      'Badkhal',
      'NIT Faridabad',
      'Ballabhgarh',
      'Mathura Road belt',
    ],
    localityKeywords: [
      'faridabad',
      'neharpar',
      'greater faridabad',
      'surajkund',
      'badkhal',
      'ballabhgarh',
      'ballabgarh',
    ],
    seoSections: [
      {
        heading: 'Why Faridabad is worth a look',
        body:
          'Faridabad is usually the most affordable way into an NCR address, and the gap in per-square-foot rates against Gurugram or South Delhi is large enough to change what kind of home a given budget buys. The city splits cleanly in two: the old sectors and NIT area west of the Mathura Road corridor, which are fully built out and well serviced, and Greater Faridabad to the east, where the newer societies are.',
      },
      {
        heading: 'Neharpar and Greater Faridabad',
        body:
          'Neharpar, marketed as Greater Faridabad, is the growth side of the city. Sectors in the 75 to 89 range hold most of the recent apartment launches and ready-to-move towers, generally at lower rates than comparable buildings elsewhere in NCR. The older sectors — 14, 15, 21 and the NIT blocks — remain the choice for buyers who want an independent house or a builder floor in a settled neighbourhood.',
      },
      {
        heading: 'Connectivity',
        body:
          'The Violet Line metro runs the length of the city along the Mathura Road axis up to Ballabhgarh, which is what makes commuting to South Delhi practical. Road access is via Mathura Road and the Faridabad–Noida–Ghaziabad corridor, and the eastern bypass has pulled Greater Faridabad closer to Noida than its distance on a map suggests.',
      },
      {
        heading: 'Shortlisting here',
        body:
          'Listings above are live NCRBRIX records for Faridabad. Because the market mixes old and new stock, the possession and property-type filters matter more here than usual — use them to separate ready independent houses from under-construction society flats before you compare prices.',
      },
    ],
    faqs: [
      {
        q: 'Is Greater Faridabad the same as Neharpar?',
        a: 'Yes. Neharpar is the local name for the eastern side of the city that is marketed as Greater Faridabad, where most of the newer apartment projects are.',
      },
      {
        q: 'Why is Faridabad cheaper than other NCR cities?',
        a: 'It developed as an industrial city rather than an office hub, so per-square-foot rates stayed lower even as metro and road connectivity improved.',
      },
      {
        q: 'Does the metro reach Faridabad?',
        a: 'Yes, the Delhi Metro Violet Line runs through the city along the Mathura Road corridor and continues to Ballabhgarh.',
      },
    ],
  },
  {
    slug: 'properties-in-ghaziabad',
    cityKey: 'ghaziabad',
    cityName: 'Ghaziabad',
    filterCity: 'Ghaziabad',
    metaTitle: 'Properties in Ghaziabad | Flats & Floors | NCRBRIX',
    metaDescription:
      'Search verified properties in Ghaziabad on NCRBRIX: flats in Indirapuram, Vaishali and Raj Nagar Extension with prices and owner contacts.',
    h1: 'Properties in Ghaziabad',
    intro:
      'Browse verified properties in Ghaziabad, including Indirapuram, Vaishali, Vasundhara, Kaushambi and Raj Nagar Extension. Filter by budget and configuration, and contact the owner or agent behind each listing directly.',
    highlights: [
      'Closest East NCR option to central Delhi',
      'Blue and Red Line metro plus Namo Bharat corridor',
      'Indirapuram, Vaishali and Vasundhara resale depth',
      'Raj Nagar Extension for new, lower-priced supply',
    ],
    localities: [
      'Indirapuram',
      'Vaishali',
      'Vasundhara',
      'Kaushambi',
      'Raj Nagar Extension',
      'Crossings Republik',
      'Siddharth Vihar',
      'Mohan Nagar',
    ],
    localityKeywords: [
      'ghaziabad',
      'indirapuram',
      'vaishali',
      'vasundhara',
      'kaushambi',
      'raj nagar extension',
      'crossings republik',
      'siddharth vihar',
      'mohan nagar',
      'govindpuram',
      'modinagar',
    ],
    seoSections: [
      {
        heading: 'Ghaziabad at a glance',
        body:
          'Ghaziabad’s advantage is distance: Kaushambi, Vaishali and Indirapuram sit right against the East Delhi border, close enough that the commute to Connaught Place or Noida is often shorter than from newer parts of NCR. The trade-off is density. These are mature, busy neighbourhoods where most transactions are resale rather than fresh launches, which suits buyers who want to move in immediately.',
      },
      {
        heading: 'Where the new supply is',
        body:
          'Raj Nagar Extension, on the NH-58 side towards Meerut, is where most of the city’s newer apartment projects are, usually at rates well below the Indirapuram belt. Siddharth Vihar and Crossings Republik are the other two newer clusters, both positioned between Ghaziabad proper and Noida, and both built around large gated townships rather than standalone towers.',
      },
      {
        heading: 'Transport',
        body:
          'Ghaziabad is served by the Blue Line at Vaishali, the Red Line at Shaheed Sthal in Mohan Nagar, and the Namo Bharat regional rail corridor towards Meerut, in addition to NH-9 and NH-58. That combination is why rental demand here holds up even in the older, denser pockets.',
      },
      {
        heading: 'Filtering this list',
        body:
          'Results above are live NCRBRIX listings in Ghaziabad. Since the market is largely resale, the furnishing, floor and possession filters are the quickest way to separate genuinely ready homes from projects still under construction, and the posted-by filter isolates owner listings with no brokerage.',
      },
    ],
    faqs: [
      {
        q: 'Which part of Ghaziabad is closest to Delhi?',
        a: 'Kaushambi and Vaishali sit directly on the East Delhi border, with Indirapuram and Vasundhara just beyond them.',
      },
      {
        q: 'Is Raj Nagar Extension a good option?',
        a: 'It carries most of the city’s newer apartment stock at lower rates than Indirapuram, with the trade-off being a longer commute into Delhi.',
      },
      {
        q: 'Are there rental listings in Ghaziabad?',
        a: 'Yes. Switch the purpose tab from buy to rent to see only properties available on rent, then set a monthly budget in the sidebar.',
      },
    ],
  },
];

// Longest keyword first so "greater noida" is tested before "noida" and
// "dwarka expressway" (Gurugram) before "dwarka" (Delhi).
const KEYWORD_INDEX = CITY_PAGES.flatMap((page) =>
  page.localityKeywords.map((keyword) => ({ keyword: clean(keyword), cityKey: page.cityKey }))
).sort((a, b) => b.keyword.length - a.keyword.length);

const REGION_HINTS = ['ncr', 'national capital region'];

/** 'ncr' for a region-level value, a cityKey when one city is named, '' otherwise. */
export function cityKeyFromText(value) {
  const text = clean(value);
  if (!text) return '';
  const hit = KEYWORD_INDEX.find((entry) => text.includes(entry.keyword));
  if (hit) return hit.cityKey;
  if (REGION_HINTS.some((word) => text.includes(word))) return 'ncr';
  return '';
}

/** Region-level ("Delhi NCR") values must not be read as the city of Delhi. */
function cityKeyFromCityField(value) {
  const text = clean(value);
  if (!text) return '';
  if (REGION_HINTS.some((word) => text.includes(word))) return 'ncr';
  return cityKeyFromText(text);
}

export function findCityPageBySlug(slug) {
  const wanted = clean(slug).replace(/^\/+|\/+$/g, '');
  if (!wanted) return null;
  return CITY_PAGES.find((page) => page.slug === wanted) || null;
}

export function findCityPageByPath(path) {
  return findCityPageBySlug(path);
}

export const cityPagePath = (page) => `/${page.slug}`;

/**
 * Strict city test for a landing page.
 *
 * cityMatches() in propertyApi.js treats every NCR city as matching every other
 * one, which is right for the "Delhi NCR" selector but wrong here -- a Noida
 * page must not list Gurugram flats. So match on the listing's own city, and
 * fall back to its locality/address text only when the city field is blank or
 * region-level.
 */
export function matchesCityPage(property, page) {
  if (!property || !page) return false;
  const fromCity = cityKeyFromCityField(property.city);
  if (fromCity && fromCity !== 'ncr') return fromCity === page.cityKey;

  const text = [property.locality, property.address, property.projectName, property.title]
    .filter(Boolean)
    .join(' ');
  const fromText = cityKeyFromText(text);
  return fromText === page.cityKey;
}
