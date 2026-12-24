import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { LostScreen } from '../LostScreen.tsx';
import { labsHref } from '../practice/practiceRoute.ts';
import { orderConfirmations, shortLinks, ticketSale } from './catalog.ts';
import { LabPage } from './lab/LabPage.tsx';
import { orderConfirmationsLab } from './order-confirmations/orderConfirmationsLab.ts';
import { shortLinksLab } from './short-links/shortLinksLab.ts';
import { ticketSaleLab } from './ticket-sale/ticketSaleLab.ts';
import '../practice/practice.css';

interface BlueprintSectionProps {
  blueprintId: string;
  store: KeyValueStore;
}

/** The page of one Blueprint. */
export default function BlueprintSection({ blueprintId, store }: BlueprintSectionProps) {
  // The key gives every lab a page of its own. Without it, one lab would take over another's design.
  if (blueprintId === ticketSale.id)
    return <LabPage key={blueprintId} lab={ticketSaleLab} store={store} />;
  if (blueprintId === shortLinks.id)
    return <LabPage key={blueprintId} lab={shortLinksLab} store={store} />;
  if (blueprintId === orderConfirmations.id)
    return <LabPage key={blueprintId} lab={orderConfirmationsLab} store={store} />;
  return (
    <LostScreen
      message={`There’s no blueprint called “${blueprintId}”.`}
      nearby={{ name: 'All labs', href: labsHref }}
    />
  );
}
