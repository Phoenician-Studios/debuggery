import { addDays, loanDays } from './dates.ts';
import type { LoanStore } from './loanStore.ts';

const maxRenewals = 2;

export interface RenewRequest {
  loanId: string;
  /** The member who's signed in. It comes from the session, not from the page. */
  memberId: string;
  /** The due date the page was showing when the member pressed Renew. */
  shownDueOn: string;
}

interface Library {
  store: LoanStore;
  /** Today's date where the library is. */
  today: string;
}

/** Responds to POST /loans/:id/renew. */
export function renewLoan(request: RenewRequest, { store, today }: Library) {
  return store.inTransaction(() => {
    const loan = store.find(request.loanId);
    if (!loan || loan.memberId !== request.memberId) {
      return { status: 404, body: { reason: 'not-found' } };
    }
    if (loan.returnedOn !== null) return { status: 409, body: { reason: 'returned' } };
    if (loan.dueOn !== request.shownDueOn) return { status: 409, body: { reason: 'changed' } };
    if (loan.dueOn < today) return { status: 409, body: { reason: 'overdue' } };
    if (loan.renewals >= maxRenewals) return { status: 409, body: { reason: 'no-renewals-left' } };

    const waiting = store.waitingFor(loan.toolId);
    if (waiting.length > 0) {
      return { status: 409, body: { reason: 'others-waiting', waiting: waiting.length } };
    }

    const dueOn = addDays(loan.dueOn, loanDays);
    store.saveRenewal(loan.id, dueOn, loan.renewals + 1);
    return { status: 200, body: { dueOn } };
  });
}
