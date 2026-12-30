import type { QueryPlan } from '../catalog/incidentRecording.ts';
import { Output } from '../code/Output.tsx';
import type { Following } from './following.ts';
import { mentions } from './names.ts';
import { PinButton } from './PinButton.tsx';
import { planPin, type PinBoard } from './pins.ts';

interface QueryPlansProps {
  about: string | undefined;
  plans: readonly QueryPlan[];
  pinBoard: PinBoard;
  following: Following;
}

/** The queries behind the evidence, each with what the database says it did to answer it. */
export function QueryPlans({ about, plans, pinBoard, following }: QueryPlansProps) {
  return (
    <section className="query-plans" aria-labelledby="query-plans-heading">
      <h3 id="query-plans-heading">Query plans</h3>
      {about && <p className="evidence__about">{about}</p>}
      <ul className="evidence-cards">
        {plans.map((plan) => {
          const pin = planPin(plan);
          return (
            <li
              key={plan.name}
              className="evidence-card"
              data-followed={following.current !== null && mentions(plan.name, following.current)}
            >
              <details>
                <summary>
                  <span className="evidence-card__title">{plan.name}</span>{' '}
                  <span className="evidence-card__meta">{plan.about}</span>
                </summary>
                <p className="query-plan__label">The query</p>
                <Output text={plan.query} />
                <p className="query-plan__label">Its plan</p>
                <Output text={plan.text} />
              </details>
              <PinButton
                isPinned={pinBoard.isPinned(pin.id)}
                what={`the plan for ${plan.name}`}
                onClick={() => pinBoard.toggle(pin)}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
