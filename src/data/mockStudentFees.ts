import type {
  StudentPaymentMethodId,
  StudentRecentPaymentItem,
} from '../types/dashboard';

export const QUICK_SETTLEMENT_METHODS: StudentPaymentMethodId[] = [
  'UPI',
  'Debit / Credit Card',
  'Net Banking',
  'Desk Counter',
];

export const INITIAL_STUDENT_RECENT_PAYMENTS: StudentRecentPaymentItem[] = [
  {
    id: 'srp-sep',
    iconType: 'bank',
    title: 'September Membership Fee',
    date: '03 Sep 2026',
    methodLabel: 'UPI Record',
    amount: 2500,
    statusLabel: 'Paid',
    receiptRef: '#RCP-89211',
  },
  {
    id: 'srp-aug',
    iconType: 'cash',
    title: 'August Membership Fee',
    date: '03 Aug 2026',
    methodLabel: 'Desk Cash',
    amount: 2500,
    statusLabel: 'Paid',
    receiptRef: '#RCP-78194',
  },
];
