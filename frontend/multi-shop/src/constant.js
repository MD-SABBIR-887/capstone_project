/**
 * App-wide constants. Every colour used on the site lives in COLORS.
 *
 * Components never write a hex value: CSS uses var(--color-<name>) (set from COLORS by
 * src/theme.js at start-up), and JS can import COLORS directly.
 * To re-brand the site, change the values here only.
 */

export const BRAND = {
  name: 'MultiShop',
  tagline: 'Cash on delivery · Delivered to all 64 districts',
};

export const COLORS = {
  // Brand
  primary: '#0E6B60', // deep teal: buttons, links, brand panel
  primaryDark: '#0A4F47', // hover / pressed
  primaryTint: '#DDEFEA', // focus ring, soft highlights
  onPrimary: '#FFFFFF', // text on primary
  onPrimaryMuted: '#D4ECE6', // secondary text on primary
  onPrimaryLine: '#3C8A80', // dividers and locked buttons on the teal summary panel

  // Membership accent (member prices, badges, check marks)
  member: '#F2B441', // marigold
  memberTint: '#FDF1D8',
  onMember: '#4A3300', // text on marigold

  // Second-hand items ("Used – good" badges, FR-56)
  used: '#3D3A8C', // indigo text, apart from the brand teal and the member marigold
  usedTint: '#ECEBFA',

  // Neutrals
  ink: '#15201E', // main text; also the dark top strip, footer and dark buttons
  onInk: '#FFFFFF', // text on ink
  onInkMuted: '#B9C4C1', // secondary text on ink (footer)
  onInkLink: '#DCE3E0', // links on ink
  muted: '#4F5B58', // secondary text
  subtle: '#6B7774', // hints, placeholders
  line: '#DCE3E0', // borders, dividers
  lineStrong: '#C9D2CE', // input borders
  ground: '#F4F6F5', // page background
  surface: '#FFFFFF', // cards, forms
  imageTile: '#E9EFEC', // background behind product pictures / placeholders
  chatGround: '#F8FAF9', // inside the Ask AI chat
  rating: '#C98A12', // stars

  // Feedback
  danger: '#B42318',
  dangerTint: '#FEF3F2',
  success: '#1E7A3D',
  successTint: '#ECF7EF',

  // Shadows and overlays
  shadow: 'rgba(21, 32, 30, 0.3)', // card / panel shadows (ink at 30%)
  primaryShadow: 'rgba(14, 107, 96, 0.55)', // glow under the Ask AI button
  onPrimaryOverlay: 'rgba(255, 255, 255, 0.14)', // icon chips on teal

  // Third party
  google: '#4285F4',
};

export const FONTS = {
  heading: "'Space Grotesk', Inter, system-ui, sans-serif",
  body: "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif",
};

// Backend (Django) — set VITE_API_URL in .env; this is the local default.
export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1').replace(/\/$/, '');

// Google login (optional). Empty = the Google button explains it is not set up.
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

// Stripe publishable key (pk_test_…). Empty = card payment is hidden at checkout; cash on delivery still works.
export const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';

// Keys used in localStorage
export const STORAGE_KEYS = {
  access: 'access',
  refresh: 'refresh',
  cartToken: 'cartToken',
};

// Same rule as Django's validators, checked before sending (the server checks again).
export const PASSWORD_MIN_LENGTH = 8;

export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  verifyEmail: '/verify-email',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  track: '/track',
  shop: '/shop',
  product: (slug) => `/p/${slug}`,
  store: (slug) => `/stores/${slug}`,
  membership: '/membership',
  membershipWelcome: '/membership/success',
  cart: '/cart',
  checkout: '/checkout',
  orderPlaced: (number) => `/order-success/${number}`,
  account: '/account',
  orders: '/account/orders',
  order: (number) => `/account/orders/${number}`,
  addresses: '/account/addresses',
  wishlist: '/account/wishlist',
  myMembership: '/account/membership',
  sell: '/sell',
  // Seller center
  vendor: '/vendor',
  vendorProducts: '/vendor/products',
  vendorProductNew: '/vendor/products/new',
  vendorProduct: (id) => `/vendor/products/${id}`,
  vendorImport: '/vendor/products/import',
  vendorOrders: '/vendor/orders',
  vendorOrder: (id) => `/vendor/orders/${id}`,
  vendorEarnings: '/vendor/earnings',
  vendorPayouts: '/vendor/payouts',
  vendorStore: '/vendor/store',
  // Admin (staff only)
  admin: '/admin',
  adminSellers: '/admin/sellers',
  adminListings: '/admin/listings',
};

// ---------- Admin ----------
export const ADMIN_SELLER_TABS = [
  { value: 'pending', label: 'Waiting' },
  { value: 'approved', label: 'Approved' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'rejected', label: 'Rejected' },
  { value: '', label: 'All' },
];

export const ADMIN_REPORT_TABS = [
  { value: 'open', label: 'Open' },
  { value: 'actioned', label: 'Action taken' },
  { value: 'dismissed', label: 'Dismissed' },
];

export const VENDOR_STATUS = {
  pending: { label: 'Waiting', tone: 'member' },
  approved: { label: 'Approved', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
  suspended: { label: 'Suspended', tone: 'danger' },
};

// ---------- Seller center ----------
export const STATS_PERIODS = [
  { value: '7d', label: '7 days', days: 7 },
  { value: '30d', label: '30 days', days: 30 },
  { value: '90d', label: '90 days', days: 90 },
  { value: 'all', label: 'All time', days: null },
];

export const PRODUCT_STATUS = {
  draft: { label: 'Draft', tone: 'member' },
  published: { label: 'Published', tone: 'success' },
  archived: { label: 'Archived', tone: 'danger' },
};

export const VISIBILITY_LABELS = { public: 'Everyone', members_only: 'Members only' };

// Vendor order statuses still waiting for the seller to ship
export const TO_SHIP_STATUSES = ['paid', 'confirmed', 'processing'];

export const VENDOR_ORDER_TABS = [
  { value: '', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'confirmed', label: 'Cash on delivery' },
  { value: 'processing', label: 'Packing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const COURIERS = ['Steadfast', 'Pathao', 'RedX', 'Sundarban Courier', 'eCourier', 'Other'];

// Same columns as the backend CSV import (backend/api.md "catalog"). condition + condition_note are optional (empty = new).
export const PRODUCT_CSV_COLUMNS = [
  'title', 'description', 'category_slug', 'price', 'member_price', 'stock', 'sku', 'visibility', 'status', 'condition', 'condition_note',
];

// New or second-hand (catalog.Product.Condition, FR-56)
export const PRODUCT_CONDITIONS = [
  { value: 'new', label: 'New', hint: 'Unused, in original condition' },
  { value: 'like_new', label: 'Used – like new', hint: 'Used a little, no visible marks' },
  { value: 'good', label: 'Used – good', hint: 'Normal signs of use, works perfectly' },
  { value: 'fair', label: 'Used – fair', hint: 'Clear wear or small faults (describe them)' },
];

// Shop filter values (?condition=)
export const CONDITION_FILTERS = [
  { value: '', label: 'New and used' },
  { value: 'new', label: 'New only' },
  { value: 'used', label: 'Used / pre-owned only' },
];
export const LOW_STOCK_AT = 5;

// locations.Upazila.delivery_zone values (each seller sets a fee per zone)
export const DELIVERY_ZONES = [
  { value: 'inside_dhaka', label: 'Inside Dhaka' },
  { value: 'sub_dhaka', label: 'Sub Dhaka' },
  { value: 'outside_dhaka', label: 'Outside Dhaka' },
];

export const PHONE_PATTERN = /^01[3-9]\d{8}$/; // Bangladeshi mobile number, same rule as the backend

export const RETURN_REASONS = ['Wrong size', 'Damaged on arrival', 'Not as described', 'Changed my mind'];

export const PAGE_SIZE = 20; // products per page in the shop (backend max is 100)
export const HOME_PRODUCT_COUNT = 8;
export const CHAT_HISTORY_LIMIT = 10; // messages sent to POST chat/ (FR-48)

export const PRODUCT_SORTS = [
  { value: '-created_at', label: 'Newest' },
  { value: '-popularity', label: 'Popular' },
  { value: 'price', label: 'Price: low to high' },
  { value: '-price', label: 'Price: high to low' },
];

export const REPORT_REASONS = [
  { value: 'counterfeit', label: 'Counterfeit or fake' },
  { value: 'wrong_category', label: 'Wrong category' },
  { value: 'offensive', label: 'Offensive content' },
  { value: 'scam', label: 'Scam or fraud' },
  { value: 'other', label: 'Other' },
];

// Order and vendor-order statuses as people read them (orders/track/)
export const ORDER_STATUS_LABELS = {
  pending_payment: 'Waiting for payment',
  placed: 'Placed',
  paid: 'Paid',
  confirmed: 'Confirmed (cash on delivery)',
  processing: 'Being packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  completed: 'Completed',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

// Which colour family a status chip uses (classes .status--member / --primary / --success / --danger)
export const ORDER_STATUS_TONE = {
  pending_payment: 'member', placed: 'primary', paid: 'primary', confirmed: 'primary', processing: 'primary',
  shipped: 'primary', delivered: 'success', completed: 'success', cancelled: 'danger', refunded: 'danger',
};
