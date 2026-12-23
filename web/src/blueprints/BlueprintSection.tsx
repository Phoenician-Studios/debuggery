import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { LostScreen } from '../LostScreen.tsx';
import { problemsHref } from '../practice/practiceRoute.ts';
import { ticketSale } from './catalog.ts';
import type { StartEvening } from './ticket-sale/runEvening.ts';
import { TicketSalePage } from './ticket-sale/TicketSalePage.tsx';
import '../practice/practice.css';

interface BlueprintSectionProps {
  blueprintId: string;
  store: KeyValueStore;
  startEvening?: StartEvening;
}

/** The page of one Blueprint. */
export default function BlueprintSection({
  blueprintId,
  store,
  startEvening,
}: BlueprintSectionProps) {
  if (blueprintId === ticketSale.id) {
    return <TicketSalePage store={store} startEvening={startEvening} />;
  }
  return (
    <LostScreen
      message={`There’s no blueprint called “${blueprintId}”.`}
      nearby={{ name: 'All problems', href: problemsHref }}
    />
  );
}
