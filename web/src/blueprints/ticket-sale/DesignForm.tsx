import type { ReactNode } from 'react';
import { NumberField } from '../NumberField.tsx';
import {
  costOf,
  databaseQueries,
  prices,
  type ClaimRule,
  type DatabaseSize,
  type Design,
} from './design.ts';
import { budget } from './targets.ts';
import { claimWording } from './wording.ts';

interface DesignFormProps {
  design: Design;
  onChange: (change: Partial<Design>) => void;
}

const databaseSizes = Object.keys(databaseQueries) as DatabaseSize[];
const claimRules = Object.keys(claimWording) as ClaimRule[];
/** Where the number starts when someone turns a decision on. */
const usualHoldMinutes = 5;
const usualLetInPerMinute = 1000;

export function DesignForm({ design, onChange }: DesignFormProps) {
  const cost = costOf(design);
  return (
    <section className="design-form" aria-labelledby="design-heading">
      <h2 id="design-heading">Your design</h2>
      <p data-over={cost > budget}>
        <strong>${cost}</strong> for the evening, of ${budget}
        {cost > budget && '. That’s over budget.'}
      </p>

      <Decision name="Servers">
        <NumberField
          label="How many"
          unit={`$${prices.server} each`}
          value={design.servers}
          min={1}
          max={12}
          onChange={(servers) => onChange({ servers })}
        />
      </Decision>

      <Decision name="Database">
        {databaseSizes.map((size) => (
          <Choice
            key={size}
            name="database"
            isChosen={design.database === size}
            onChoose={() => onChange({ database: size })}
          >
            {databaseQueries[size]} queries at a time, ${prices.database[size]}
          </Choice>
        ))}
      </Decision>

      <Decision
        name="Seat map"
        about="Each server can keep a copy of the map. With 0, it reads the database for every visitor."
      >
        <NumberField
          label="Oldest copy to show"
          unit="seconds"
          value={design.mapAgeSeconds}
          min={0}
          max={60}
          onChange={(mapAgeSeconds) => onChange({ mapAgeSeconds })}
        />
      </Decision>

      <Decision name="Claiming a seat">
        {claimRules.map((claim) => (
          <Choice
            key={claim}
            name="claim"
            isChosen={design.claim === claim}
            onChoose={() => onChange({ claim })}
          >
            {claimWording[claim]}
          </Choice>
        ))}
      </Decision>

      <Decision
        name="Keeping an unpaid seat"
        about="The clock starts when someone gets the seat. When it runs out, anyone can have it."
      >
        <Choice
          name="hold"
          isChosen={design.holdMinutes === null}
          onChoose={() => onChange({ holdMinutes: null })}
        >
          Until it’s paid for
        </Choice>
        <Choice
          name="hold"
          isChosen={design.holdMinutes !== null}
          onChoose={() => onChange({ holdMinutes: usualHoldMinutes })}
        >
          For a set time
        </Choice>
        {design.holdMinutes !== null && (
          <NumberField
            label="How long"
            unit="minutes"
            value={design.holdMinutes}
            min={1}
            max={30}
            onChange={(holdMinutes) => onChange({ holdMinutes })}
          />
        )}
      </Decision>

      <Decision name="Waiting room">
        <Choice
          name="waiting-room"
          isChosen={design.letInPerMinute === null}
          onChoose={() => onChange({ letInPerMinute: null })}
        >
          None. Everyone goes straight to the map
        </Choice>
        <Choice
          name="waiting-room"
          isChosen={design.letInPerMinute !== null}
          onChoose={() => onChange({ letInPerMinute: usualLetInPerMinute })}
        >
          Let people in at a steady pace, ${prices.waitingRoom}
        </Choice>
        {design.letInPerMinute !== null && (
          <NumberField
            label="Let in"
            unit="people a minute"
            value={design.letInPerMinute}
            min={50}
            max={5000}
            onChange={(letInPerMinute) => onChange({ letInPerMinute })}
          />
        )}
      </Decision>
    </section>
  );
}

function Decision({
  name,
  about,
  children,
}: {
  name: string;
  about?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="decision">
      <legend>{name}</legend>
      {about && <p>{about}</p>}
      {children}
    </fieldset>
  );
}

interface ChoiceProps {
  name: string;
  isChosen: boolean;
  onChoose: () => void;
  children: ReactNode;
}

function Choice({ name, isChosen, onChoose, children }: ChoiceProps) {
  return (
    <label className="choice">
      <input type="radio" name={name} checked={isChosen} onChange={onChoose} />
      <span>{children}</span>
    </label>
  );
}
