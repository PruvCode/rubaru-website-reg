/**
 * RUBARU: MAITRI registration: the website’s First Year and Second Year forms → doPost → this spreadsheet.
 * No payment is collected online. A pass counts as SOLD only after an organiser confirms the
 * offline payment (a row in the Allocations sheet). Prices are in rupees.
 */
var MAITRI = {
  event: 'RUBARU: MAITRI',
  domain: 'iiitkalyani.ac.in',
  primaryAdmin: 'iiitkalyanifreshers@gmail.com',
  // Tentative; confirm with the organisers. Every website submission after this time is refused.
  deadline: '2026-10-23T23:59:00+05:30',
  termsVersion: 'maitri-2026-v3',
  consentVersion: 'maitri-whatsapp-group-v2',
  years: {
    first: {
      label: 'First Year',
      title: 'RUBARU: MAITRI — FIRST YEAR REGISTRATION',
      code: 'FY',
      min: 1613,
      max: 1852,
      tiers: {
        early: { label: 'Early Bird', price: 489, capacity: 25 },
        regular: { label: 'Regular', price: 639, capacity: 75 },
      },
    },
    second: {
      label: 'Second Year',
      title: 'RUBARU: MAITRI — SECOND YEAR REGISTRATION',
      code: 'SY',
      min: 1401,
      max: 1612,
      tiers: {
        early: { label: 'Early Bird', price: 689, capacity: 10 },
        regular: { label: 'Regular', price: 839, capacity: 65 },
      },
    },
  },
};

var TABS = {
  registrations: 'Registrations',
  allocations: 'Allocations',
  audit: 'Audit',
  students: 'Students',
};

var STATUS = {
  SUBMITTED: 'SUBMITTED',
  ELIGIBILITY_PENDING: 'ELIGIBILITY_PENDING',
  AWAITING_OFFLINE_PAYMENT: 'AWAITING_OFFLINE_PAYMENT',
  PAID_CONFIRMED: 'PAID_CONFIRMED',
  WAITLISTED: 'WAITLISTED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
};

/** Answer keys used by the ledger normaliser (the website answers are mapped onto them). */
var Q = {
  name: 'Full name',
  number: 'Registration number',
  branch: 'Branch / department',
  food: 'Food preference',
  residence: 'Hostel or day scholar',
  ticket: 'Ticket preference',
  phone: 'WhatsApp number',
  terms: 'Event terms',
  privacy: 'Privacy notice',
  whatsapp: 'WhatsApp group (optional)',
};

var CHOICES = {
  food: ['Vegetarian', 'Non-vegetarian'],
  residence: ['Hostel', 'Day scholar'],
  terms: 'I have read and agree to the RUBARU: MAITRI Terms & Conditions.',
  privacy:
    'I have read the Privacy Policy and agree that the organisers may use these details to verify my eligibility and manage my registration.',
  whatsapp:
    'I would like to be added to the RUBARU: MAITRI WhatsApp group. I understand that other group members may be able to view my phone number.',
};

var CONFIRMATION_MESSAGE =
  'Your MAITRI registration request has been received. Your ticket will be confirmed after eligibility and offline payment verification by the organizers. Submission does not guarantee availability.';

var REG_COLUMNS = [
  'Registration ID',
  'Form',
  'Response ID',
  'Submitted at',
  'Full name',
  'Verified email',
  'Registration number',
  'Academic year',
  'Branch',
  'Food preference',
  'Residence',
  'Ticket requested',
  'Ticket assigned',
  'Amount (₹)',
  'Status',
  'Eligibility',
  'Offline payment',
  'Pass',
  'WhatsApp number',
  'WhatsApp group consent',
  'Consent at',
  'Consent version',
  'Terms accepted',
  'Privacy accepted',
  'Confirmed at',
  'Confirmed by',
  'Notes',
  'Issues',
  'Updated at',
];
var ALLOCATION_COLUMNS = [
  'Allocation ID',
  'Registration ID',
  'Year',
  'Tier',
  'Amount (₹)',
  'Confirmed at',
  'Confirmed by',
  'Operation ID',
  'Cancelled at',
  'Cancelled by',
];
var AUDIT_COLUMNS = ['At', 'Actor', 'Action', 'Registration ID', 'Details', 'Operation ID'];
var STUDENT_COLUMNS = ['Registration number', 'Institutional email', 'Full name', 'Academic year'];
