import type { Lab, LabTypes } from './lab/lab.ts';
import { orderConfirmationsLab } from './order-confirmations/orderConfirmationsLab.ts';
import OrderConfirmationsWalkthrough from './order-confirmations/Walkthrough.tsx';
import { shortLinksLab } from './short-links/shortLinksLab.ts';
import ShortLinksWalkthrough from './short-links/Walkthrough.tsx';
import { ticketSaleLab } from './ticket-sale/ticketSaleLab.ts';
import TicketSaleWalkthrough from './ticket-sale/Walkthrough.tsx';

/**
 * What the player finds out in each lab, which the build keeps off its page. A lab downloads its
 * walkthrough late, and the build needs it at once.
 */
export const labs: readonly Pick<Lab<LabTypes>, 'summary' | 'weakSpots' | 'Walkthrough'>[] = [
  { ...ticketSaleLab, Walkthrough: TicketSaleWalkthrough },
  { ...shortLinksLab, Walkthrough: ShortLinksWalkthrough },
  { ...orderConfirmationsLab, Walkthrough: OrderConfirmationsWalkthrough },
];
