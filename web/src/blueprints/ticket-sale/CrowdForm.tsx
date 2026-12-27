import { Choice } from '../../fields/Decision.tsx';
import { NumberField } from '../../fields/NumberField.tsx';
import { crowdLimits, type OwnCrowd } from './ownCrowd.ts';

interface CrowdFormProps {
  crowd: OwnCrowd;
  onChange: (crowd: OwnCrowd) => void;
}

/** Where the minute starts when someone lets a server stop. */
const usualStop = 3;

/** How many people come, how fast, and whether a server stops. */
export function CrowdForm({ crowd, onChange }: CrowdFormProps) {
  const change = (part: Partial<OwnCrowd>) => onChange({ ...crowd, ...part });
  return (
    <>
      <NumberField
        label="How many come"
        unit="people"
        value={crowd.people}
        {...crowdLimits.people}
        onChange={(people) => change({ people })}
      />
      <NumberField
        label="Half are there within"
        unit="seconds"
        value={crowd.halfWithinSeconds}
        {...crowdLimits.halfWithinSeconds}
        onChange={(halfWithinSeconds) => change({ halfWithinSeconds })}
      />
      <Choice
        name="server-stops"
        isChosen={crowd.serverStopsAtMinute === null}
        onChoose={() => change({ serverStopsAtMinute: null })}
      >
        Every server keeps running
      </Choice>
      <Choice
        name="server-stops"
        isChosen={crowd.serverStopsAtMinute !== null}
        onChoose={() => change({ serverStopsAtMinute: usualStop })}
      >
        One server stops, and doesn’t come back
      </Choice>
      {crowd.serverStopsAtMinute !== null && (
        <NumberField
          label="It stops after"
          unit="minutes"
          value={crowd.serverStopsAtMinute}
          {...crowdLimits.serverStopsAtMinute}
          onChange={(serverStopsAtMinute) => change({ serverStopsAtMinute })}
        />
      )}
    </>
  );
}
