import type { ComponentType } from 'react';
import type { Lab, LabTypes } from './lab/lab.ts';
import { orderConfirmationsLab } from './order-confirmations/orderConfirmationsLab.ts';
import { Walkthrough as OrderConfirmationsWalkthrough } from './order-confirmations/Walkthrough.tsx';
import { shortLinksLab } from './short-links/shortLinksLab.ts';
import { Walkthrough as ShortLinksWalkthrough } from './short-links/Walkthrough.tsx';
import { ticketSaleLab } from './ticket-sale/ticketSaleLab.ts';
import { Walkthrough as TicketSaleWalkthrough } from './ticket-sale/Walkthrough.tsx';

interface LabAnswers extends Pick<Lab<LabTypes>, 'summary' | 'weakSpots'> {
  Walkthrough: ComponentType;
}

/** What the player finds out in each lab, which the build keeps off its page. */
export const labs: readonly LabAnswers[] = [
  { ...ticketSaleLab, Walkthrough: TicketSaleWalkthrough },
  { ...shortLinksLab, Walkthrough: ShortLinksWalkthrough },
  { ...orderConfirmationsLab, Walkthrough: OrderConfirmationsWalkthrough },
];
