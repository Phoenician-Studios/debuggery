import type { Lab, LabTypes } from './lab/lab.ts';
import { orderConfirmationsLab } from './order-confirmations/orderConfirmationsLab.ts';
import { shortLinksLab } from './short-links/shortLinksLab.ts';
import { ticketSaleLab } from './ticket-sale/ticketSaleLab.ts';

/** What the player finds out in each lab, which the build keeps off its page. */
export const labs: readonly Pick<Lab<LabTypes>, 'summary' | 'weakSpots' | 'Walkthrough'>[] = [
  ticketSaleLab,
  shortLinksLab,
  orderConfirmationsLab,
];
