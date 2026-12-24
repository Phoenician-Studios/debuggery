import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { LostScreen } from '../LostScreen.tsx';
import { labsHref } from '../practice/practiceRoute.ts';
import { shortLinks, ticketSale } from './catalog.ts';
import { LabPage } from './lab/LabPage.tsx';
import { shortLinksLab } from './short-links/shortLinksLab.ts';
import { ticketSaleLab } from './ticket-sale/ticketSaleLab.ts';
import '../practice/practice.css';

interface BlueprintSectionProps {
  blueprintId: string;
  store: KeyValueStore;
}

/** The page of one Blueprint. */
export default function BlueprintSection({ blueprintId, store }: BlueprintSectionProps) {
  if (blueprintId === ticketSale.id) return <LabPage lab={ticketSaleLab} store={store} />;
  if (blueprintId === shortLinks.id) return <LabPage lab={shortLinksLab} store={store} />;
  return (
    <LostScreen
      message={`There’s no blueprint called “${blueprintId}”.`}
      nearby={{ name: 'All labs', href: labsHref }}
    />
  );
}
