// Amihan Luxury Estate Collection: the content in one place. The seven destinations and their names come from the
// client's brand board (the names are not final). Districts, prices, sizes, amenities, summaries and
// photographs are stand-ins until the real listings arrive, except Boracay's district, summary and photographs; replace each `airbnbUrl` and `bookingComUrl` (city searches for now) with the listing's own link.

export type Photo = {
  id: string;
  alt: string;
  width: number;
  height: number;
  /** published widths of /assets/img/photo-<id>-<w>.webp; `full` is /assets/img/photo-<id>.webp */
  widths: readonly number[];
  full?: number;
  /** the client's own photograph of the place, not a stand-in */
  own?: true;
};

export type Amenity = 'wifi' | 'aircon' | 'kitchen' | 'pool' | 'gym' | 'parking' | 'workspace' | 'washer' | 'beach' | 'breakfast';

/** the island group a place is in, north to south */
export type Island = 'Luzon' | 'Visayas' | 'Mindanao';

/** the icon the brand board gives each destination */
export type Mark = 'resort' | 'church' | 'tower' | 'wave' | 'plane' | 'mountain';

export type Property = {
  slug: string;
  name: string;
  kind: 'resort' | 'residence';
  /** the location as the brand board writes it */
  location: string;
  /** district and city for the map search */
  district: string;
  city: string;
  island: Island;
  mark: Mark;
  pricePerNight: number;
  layout: string;
  areaM2?: number;
  guests: number;
  summary: string;
  amenities: readonly Amenity[];
  airbnbUrl: string;
  /** the place's own Booking.com page; the Booking.com button shows only for places that have one */
  bookingComUrl?: string;
  photo: Photo;
  /** more photographs for the details gallery, after `photo` */
  gallery?: readonly Photo[];
};

export const site = {
  name: 'Amihan Luxury Estate Collection',
  url: 'https://www.theamihan.com',
  tagline: 'Where the Breeze Leads You Home',
  email: 'hello@theamihan.com',
  checkInTime: '14:00',
  checkOutTime: '11:00',
} as const;

const img = (id: string, alt: string, width: number, height: number, full = 1280): Photo => ({ id, alt, width, height, widths: [320, 500, 960], full });

// the surroundings: stand-ins for the gallery until each place's own photographs arrive
const antiqueBeach: Photo = { id: 'f167857107', alt: "A long pebble beach under a blue sky on the west coast of Antique, trees at the water's edge", width: 1280, height: 853, widths: [500, 960], full: 1280 };
const culasiShore: Photo = { id: 'f89903251', alt: 'Outrigger boats on a dark sand shore in Antique, an island on the horizon', width: 960, height: 748, widths: [500, 960] };
const iloiloPark: Photo = { id: 'f160639492', alt: 'Condominium towers along a street in Iloilo Business Park', width: 960, height: 720, widths: [500, 960] };
const manilaSunset: Photo = { id: 'f89561115', alt: 'The towers of Bonifacio Global City and Makati at sunset', width: 1280, height: 732, widths: [500, 960], full: 1280 };
const davaoSkyline: Photo = { id: 'f148634125', alt: 'High-rise towers of Davao City against green hills under a clear sky', width: 1280, height: 960, widths: [500, 960], full: 1280 };

// Boracay: the client's own photographs
const own = (id: string, alt: string, width: number, height: number): Photo =>
  ({ id, alt, width, height, widths: [500, 960], full: width > 960 ? width : undefined, own: true });
const boracayBeach: Photo = { id: 'boracaybeach', alt: 'Three tall palms on a wide sand beach in Boracay, a green headland behind', width: 1920, height: 1437, widths: [500, 960], full: 1920, own: true };
const boracayInside: readonly Photo[] = [
  own('boracayliving', 'The living room: a long rattan sofa, a round low table and glass doors to the balcony', 1920, 1084),
  own('boracaybedroom', 'The bedroom: a double bed with blue linen beside a wide window over green hills', 1920, 1280),
  own('boracayroom', 'The living room seen from the dining table, with a TV and the balcony beyond', 1920, 1084),
  own('boracaydining', 'A wooden dining table with four chairs by the front door', 1920, 1084),
  own('boracaykitchen', 'The kitchen: a hob, a rice cooker, a tall fridge and a washing machine', 960, 640),
  own('boracaybath', 'The bathroom: a stone basin, a wide mirror and a walk-in shower behind glass', 1920, 1084),
  own('boracaypool', 'The shared pool at Ocean Garden Villas, with white loungers along both sides', 1339, 756),
  own('boracaygym', 'The shared gym, with dumbbells, exercise bikes and a bench', 1339, 756),
];

/** every photograph of a place, the main one first */
export const photosOf = (p: { photo: Photo; gallery?: readonly Photo[] }): readonly Photo[] => [p.photo, ...(p.gallery ?? [])];

/** the seven destinations in the brand board's order */
export const destinations: readonly Property[] = [
  {
    slug: 'sol-del-mar', name: 'Amihan Sol del Mar Resort', kind: 'resort',
    location: 'Antique, Philippines', district: 'Culasi', city: 'Antique', island: 'Visayas', mark: 'resort',
    pricePerNight: 4800, layout: 'Beachfront room', guests: 3,
    summary: 'Rooms a few steps from the sand on the west coast of Panay, with breakfast and the sea out front.',
    amenities: ['wifi', 'aircon', 'beach', 'breakfast', 'parking'],
    airbnbUrl: 'https://www.airbnb.com/s/Antique--Philippines/homes',
    bookingComUrl: 'https://www.booking.com/searchresults.html?ss=Antique%2C+Philippines',
    photo: antiqueBeach,
    gallery: [img('f155558653', 'A double bed with white linen and patterned runners in a resort room', 960, 720), culasiShore],
  },
  {
    slug: 'saint-dominique', name: 'Saint Dominique', kind: 'residence',
    location: 'Iloilo City', district: 'Iloilo Business Park', city: 'Iloilo City', island: 'Visayas', mark: 'church',
    pricePerNight: 4300, layout: '2 bedrooms', areaM2: 64, guests: 5,
    summary: 'A two-bedroom unit with a full kitchen and a balcony over Iloilo Business Park.',
    amenities: ['wifi', 'aircon', 'kitchen', 'pool', 'parking', 'washer'],
    airbnbUrl: 'https://www.airbnb.com/s/Iloilo-City--Philippines/homes',
    bookingComUrl: 'https://www.booking.com/searchresults.html?ss=Iloilo+City%2C+Philippines',
    photo: img('f73183392', 'A kitchen with wood cabinets, a black fridge and a granite island', 960, 657),
    gallery: [iloiloPark],
  },
  {
    slug: 'smdc-pampanga', name: 'SMDC Residence', kind: 'residence',
    location: 'Pampanga', district: 'San Fernando', city: 'Pampanga', island: 'Luzon', mark: 'tower',
    pricePerNight: 2600, layout: '1 bedroom', areaM2: 35, guests: 3,
    summary: 'A one-bedroom with a separate living room and balcony, an hour from Clark airport.',
    amenities: ['wifi', 'aircon', 'kitchen', 'pool', 'workspace'],
    airbnbUrl: 'https://www.airbnb.com/s/Pampanga--Philippines/homes',
    bookingComUrl: 'https://www.booking.com/searchresults.html?ss=Pampanga%2C+Philippines',
    photo: img('f187101720', 'A living room with a tan sofa, a low table and a balcony door', 960, 640),
  },
  {
    slug: 'smdc-quezon-city', name: 'SMDC Residence', kind: 'residence',
    location: 'Quezon City', district: 'Cubao', city: 'Quezon City', island: 'Luzon', mark: 'tower',
    pricePerNight: 2400, layout: 'Studio', areaM2: 24, guests: 2,
    summary: 'A bright studio with a window wall and a desk, close to the malls and trains of Cubao.',
    amenities: ['wifi', 'aircon', 'kitchen', 'workspace', 'washer'],
    airbnbUrl: 'https://www.airbnb.com/s/Quezon-City--Philippines/homes',
    bookingComUrl: 'https://www.booking.com/searchresults.html?ss=Quezon+City%2C+Philippines',
    photo: img('f147942740', 'A bright studio with a window wall, plants and a small dining table', 960, 640),
    gallery: [manilaSunset],
  },
  {
    slug: 'coastal-coast', name: 'Coastal Coast Residence', kind: 'residence',
    location: 'Boracay', district: 'Ocean Garden Villas, Newcoast', city: 'Boracay', island: 'Visayas', mark: 'wave',
    pricePerNight: 5200, layout: '1 bedroom', areaM2: 40, guests: 4,
    summary: 'A one-bedroom in Cluster B of Ocean Garden Villas, Newcoast, with a balcony, a full kitchen and a shared pool and gym.',
    amenities: ['wifi', 'aircon', 'kitchen', 'washer', 'pool', 'gym', 'beach'],
    airbnbUrl: 'https://www.airbnb.com/s/Boracay--Philippines/homes',
    bookingComUrl: 'https://www.booking.com/searchresults.html?ss=Boracay%2C+Philippines',
    photo: boracayBeach,
    gallery: boracayInside,
  },
  {
    slug: 'megaworld-naia', name: 'Megaworld Residence', kind: 'residence',
    location: 'NAIA, Metro Manila', district: 'Newport City', city: 'Pasay', island: 'Luzon', mark: 'plane',
    pricePerNight: 3100, layout: 'Studio', areaM2: 28, guests: 2,
    summary: 'A studio suite with a dining table for four, a short ride from the NAIA terminals.',
    amenities: ['wifi', 'aircon', 'kitchen', 'pool', 'parking'],
    airbnbUrl: 'https://www.airbnb.com/s/Pasay--Philippines/homes',
    bookingComUrl: 'https://www.booking.com/searchresults.html?ss=Pasay%2C+Philippines',
    photo: img('f27294315', 'A suite with a dining table for four, an armchair and a bed beyond', 960, 636),
    gallery: [manilaSunset],
  },
  {
    slug: 'megaworld-davao', name: 'Megaworld Residence', kind: 'residence',
    location: 'Davao City', district: 'Lanang', city: 'Davao City', island: 'Mindanao', mark: 'mountain',
    pricePerNight: 2650, layout: '1 bedroom', areaM2: 38, guests: 2,
    summary: 'A one-bedroom with a dining corner by the window, in Lanang on the north side of the city.',
    amenities: ['wifi', 'aircon', 'kitchen', 'pool', 'workspace'],
    airbnbUrl: 'https://www.airbnb.com/s/Davao-City--Philippines/homes',
    bookingComUrl: 'https://www.booking.com/searchresults.html?ss=Davao+City%2C+Philippines',
    photo: img('f165047557', 'A dining corner by a floor-to-ceiling window with shelves and four chairs', 960, 720),
    gallery: [davaoSkyline],
  },
];

export const amenityLabel: Record<Amenity, string> = {
  wifi: 'Wi-Fi', aircon: 'Air conditioning', kitchen: 'Kitchen', pool: 'Shared pool', gym: 'Shared gym', parking: 'Parking',
  workspace: 'Desk for work', washer: 'Washer', beach: 'On or near the beach', breakfast: 'Breakfast',
};

/** the Direct channel and the Dashboard need Supabase. Until a deployment has it, the site stays as it was: Airbnb is
 *  the main action and the request pages and Dashboard do not exist (NEXT_PUBLIC_ variables are fixed at build time). */
export const directChannelOn = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

export const placePath = (p: Pick<Property, 'slug'>) => `/places/${p.slug}`;

export const destinationBySlug = (slug: string) => destinations.find((p) => p.slug === slug);

export const peso = (n: number) => `₱${n.toLocaleString('en-US')}`;

export const lowestPrice = Math.min(...destinations.map((p) => p.pricePerNight));

/** a place as schema.org data: only facts the client has given; prices and photographs are stand-ins and are left out */
export const placeData = (p: Property) => ({
  '@type': p.kind === 'resort' ? 'Resort' : 'LodgingBusiness',
  name: p.name,
  url: `${site.url}${placePath(p)}`,
  address: { '@type': 'PostalAddress', addressLocality: p.city, addressCountry: 'PH' },
  checkinTime: site.checkInTime,
  checkoutTime: site.checkOutTime,
  parentOrganization: { '@type': 'Organization', '@id': `${site.url}/#org`, name: site.name, url: site.url },
});

/** a Google Maps search for the district and city */
export const mapSearch = (p: Property) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.district}, ${p.city}, Philippines`)}`;

/** srcset for a fetched photograph: its sized files, then the largest */
export const srcSet = (p: Photo) =>
  [...p.widths.map((w) => `/assets/img/photo-${p.id}-${w}.webp ${w}w`), ...(p.full ? [`/assets/img/photo-${p.id}.webp ${p.full}w`] : [])].join(', ');
