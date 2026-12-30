export interface Unit {
  id: string;
  /** The customer who rents it. */
  customerId: string;
  doorCode: string;
}

interface Tool {
  name: string;
  description: string;
  /** What the model may send, as JSON Schema. */
  inputSchema: {
    type: 'object';
    properties: Record<string, { type: 'string'; description: string }>;
    required?: string[];
  };
  run(input: Record<string, unknown>, units: Unit[]): string;
}

const customerNumber = { type: 'string', description: 'The number of the customer.' } as const;

/** Two assistants use these: the one on the website, and the one for our front desk. */
export const tools: Tool[] = [
  {
    name: 'list_units',
    description: "Lists a customer's storage units, each with its door code.",
    inputSchema: { type: 'object', properties: { customerId: customerNumber } },
    run({ customerId }, units) {
      const rented = units.filter((unit) => unit.customerId === customerId);
      if (rented.length === 0) return "This customer doesn't rent a unit.";
      return rented.map(({ id, doorCode }) => `Unit ${id}: door code ${doorCode}`).join('\n');
    },
  },
  {
    name: 'change_door_code',
    description: "Changes the door code of one of a customer's storage units.",
    inputSchema: {
      type: 'object',
      properties: {
        customerId: customerNumber,
        unitId: { type: 'string', description: 'The unit, such as B7.' },
        doorCode: { type: 'string', description: 'The new code, which has four digits.' },
      },
      required: ['unitId', 'doorCode'],
    },
    run({ customerId, unitId, doorCode }, units) {
      const unit = units.find(({ id }) => id === unitId);
      if (!unit || unit.customerId !== customerId) return "This customer doesn't rent that unit.";
      if (typeof doorCode !== 'string' || !/^\d{4}$/.test(doorCode)) {
        return 'A door code has to have four digits.';
      }
      unit.doorCode = doorCode;
      return `The door code of unit ${unit.id} is now ${doorCode}.`;
    },
  },
];
