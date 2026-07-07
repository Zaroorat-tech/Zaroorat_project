/**
 * Mock data for the Home screen.
 *
 * When real APIs are available, replace these with API calls in
 * `../../api/home.api.ts`. Zero screen changes required.
 */

export type ServiceItem = {
  id: string;
  label: string;
  icon: string;
  badge?: string;
};

export type SavedPlace = {
  id: string;
  label: string;
  icon: string;
  address: string;
};

export type RecentTrip = {
  id: string;
  destination: string;
  date: string;
  fare: string;
  serviceType: string;
};

export type Promotion = {
  id: string;
  title: string;
  subtitle: string;
  code?: string;
  gradient: [string, string];
};

// ─── Service grid ─────────────────────────────────────────────────────────────

export const MOCK_SERVICES: ServiceItem[] = [
  { id: 'bike', label: 'Bike', icon: '🏍️' },
  { id: 'auto', label: 'Auto', icon: '🛺', badge: 'Nearby' },
  { id: 'cab', label: 'Cab', icon: '🚕' },
  { id: 'intercity', label: 'Intercity', icon: '🚗' },
  { id: 'rental', label: 'Rental', icon: '⏱️' },
  { id: 'more', label: 'More', icon: '⊕' },
];

// ─── Saved places ─────────────────────────────────────────────────────────────

export const MOCK_SAVED_PLACES: SavedPlace[] = [
  { id: 'home', label: 'Home', icon: '🏠', address: 'Sector 12, Noida' },
  { id: 'work', label: 'Work', icon: '🏢', address: 'Connaught Place, Delhi' },
];

// ─── Recent trips ─────────────────────────────────────────────────────────────

export const MOCK_RECENT_TRIPS: RecentTrip[] = [
  {
    id: '1',
    destination: 'Connaught Place',
    date: 'Today, 9:15 AM',
    fare: '₹180',
    serviceType: 'Auto',
  },
  {
    id: '2',
    destination: 'Indira Gandhi Airport',
    date: 'Yesterday, 6:30 AM',
    fare: '₹520',
    serviceType: 'Cab',
  },
  {
    id: '3',
    destination: 'Lajpat Nagar',
    date: 'Mon, 7:45 PM',
    fare: '₹95',
    serviceType: 'Bike',
  },
];

// ─── Promotions ───────────────────────────────────────────────────────────────

export const MOCK_PROMOTIONS: Promotion[] = [
  {
    id: '1',
    title: '50% off your first ride',
    subtitle: 'Use code ZAROORAT50',
    code: 'ZAROORAT50',
    gradient: ['#1F2B6D', '#2A3A8C'],
  },
  {
    id: '2',
    title: 'Refer & Earn ₹100',
    subtitle: 'Share with friends',
    gradient: ['#C47A00', '#F5A623'],
  },
  {
    id: '3',
    title: 'Auto rides at ₹10/km',
    subtitle: 'Limited time offer',
    gradient: ['#16A34A', '#22C55E'],
  },
];
