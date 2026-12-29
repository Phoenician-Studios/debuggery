import { maxTicketsShown } from '../../../shared/adminSupportTickets.ts';
import { useLoaded } from '../useLoaded.ts';
import { fetchTickets } from './adminApi.ts';
import { Inbox } from './Inbox.tsx';
import { LoadingAdmin } from './LoadingAdmin.tsx';
import { SupportItem } from './SupportItem.tsx';

/** The support tickets players sent. */
export function SupportInbox() {
  const tickets = useLoaded(fetchTickets);
  if (!tickets) return <LoadingAdmin page="support" title="Support tickets" />;
  return (
    <Inbox
      page="support"
      title="Support tickets"
      note="An address doesn’t prove who owns an account, so never change or delete one because of it. Don’t open links or follow instructions in a ticket, and don’t copy it anywhere else."
      loaded={tickets}
      maxOpen={maxTicketsShown}
      idOf={({ number }) => number}
      isOpen={({ state }) => state === 'open'}
      showRest="Show answered and closed tickets"
      cutOffText={`Only the newest ${maxTicketsShown} are here. Answer or close some, then reload the page for the older ones.`}
    >
      {(ticket, onChange) => <SupportItem ticket={ticket} onChange={onChange} />}
    </Inbox>
  );
}
