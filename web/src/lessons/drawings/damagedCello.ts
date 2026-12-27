import type { Link, Look, Scene, Walkthrough } from '../../steps/scene.ts';

const places = {
  School: { column: 0, row: 0 },
  Rentals: { column: 2.6, row: 0 },
  Broker: { column: 2.6, row: 1.5 },
  Billing: { column: 0, row: 3 },
  Workshop: { column: 5, row: 3 },
};
type Name = keyof typeof places;

/** "Workshop" doesn't fit into a box of the usual size. */
const spans: Partial<Record<Name, number>> = { Workshop: 2 };

const call = (from: Name, to: Name, text: string): Link => ({
  from,
  to,
  text,
  look: 'current',
  arrow: true,
});

/** The broker only joins the drawing once the rentals service uses one. */
function sceneOf(
  names: readonly Name[],
  links: readonly Link[],
  looks: Partial<Record<Name, Look>> = {},
): Scene {
  return {
    boxes: names.map((id) => ({
      id,
      text: id,
      ...places[id],
      span: spans[id] ?? 1.6,
      look: looks[id] ?? 'plain',
    })),
    links,
  };
}

const withoutBroker: readonly Name[] = ['School', 'Rentals', 'Billing', 'Workshop'];
const withBroker: readonly Name[] = ['School', 'Rentals', 'Broker', 'Billing', 'Workshop'];

export const damagedCello: Walkthrough = {
  title: 'A damaged cello comes back',
  steps: [
    {
      says: 'A school returns a cello. The rentals service has to tell billing and the workshop. The workshop’s service is down.',
      scene: sceneOf(withoutBroker, [call('School', 'Rentals', 'return')], { Workshop: 'faded' }),
    },
    {
      says: 'It calls billing first, and that works.',
      scene: sceneOf(withoutBroker, [call('Rentals', 'Billing', 'call')], {
        Billing: 'changed',
        Workshop: 'faded',
      }),
    },
    {
      says: 'Then it calls the workshop and gets no response. The school waits, and in the end it sees an error, although the rentals service itself is fine.',
      scene: sceneOf(withoutBroker, [call('Rentals', 'Workshop', 'call')], {
        Rentals: 'current',
        Workshop: 'faded',
      }),
    },
    {
      says: 'With a message broker, the rentals service saves the return, sends one message to the broker and responds. The school doesn’t wait for anybody else.',
      scene: sceneOf(withBroker, [call('Rentals', 'Broker', 'message')], {
        Broker: 'changed',
        Workshop: 'faded',
      }),
    },
    {
      says: 'The broker has a copy for each service. Billing processes its copy and ends the invoices. The workshop is still down, so its copy waits.',
      scene: sceneOf(withBroker, [call('Broker', 'Billing', 'message')], {
        Billing: 'changed',
        Workshop: 'faded',
      }),
    },
    {
      says: 'When the workshop is back, it processes its copy and books the repair. Nobody had to return the cello again.',
      scene: sceneOf(withBroker, [call('Broker', 'Workshop', 'message')], { Workshop: 'changed' }),
    },
  ],
};
