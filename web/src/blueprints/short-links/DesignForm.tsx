import { Choice, Decision } from '../../fields/Decision.tsx';
import { NumberField } from '../../fields/NumberField.tsx';
import { Cost } from '../lab/Cost.tsx';
import { costOf, limits, prices, type CodeRule, type Design, type MissRule } from './design.ts';
import { budget } from './targets.ts';
import { codeWording, missWording } from './wording.ts';

interface DesignFormProps {
  design: Design;
  onChange: (change: Partial<Design>) => void;
}

const codeRules = Object.keys(codeWording) as CodeRule[];
const missRules = Object.keys(missWording) as MissRule[];

export function DesignForm({ design, onChange }: DesignFormProps) {
  return (
    <section className="design-form" aria-labelledby="design-heading">
      <h3 id="design-heading">Your design</h3>
      <Cost cost={costOf(design)} budget={budget} period="morning" />

      <Decision name="Servers">
        <NumberField
          label="How many"
          unit={`$${prices.server} each`}
          value={design.servers}
          {...limits.servers}
          onChange={(servers) => onChange({ servers })}
        />
      </Decision>

      <Decision
        name="Size of the cache"
        about="All servers share it. When it’s full, the link that was used longest ago makes room."
      >
        <NumberField
          label="Room for"
          unit={`links, $${prices.thousandCachedLinks} for every 1,000`}
          value={design.cachedLinks}
          {...limits.cachedLinks}
          onChange={(cachedLinks) => onChange({ cachedLinks })}
        />
      </Decision>

      <Decision
        name="Age of a copy"
        about="After this long, a link is read from the database again. Until then, the cache doesn’t hear about changes."
      >
        <NumberField
          label="Keep a link for"
          unit="seconds"
          value={design.keepSeconds}
          {...limits.keepSeconds}
          onChange={(keepSeconds) => onChange({ keepSeconds })}
        />
      </Decision>

      <Decision
        name="When a link isn’t in the cache"
        about="Several requests can want the same link before the first one has it."
      >
        {missRules.map((onMiss) => (
          <Choice
            key={onMiss}
            name="on-miss"
            isChosen={design.onMiss === onMiss}
            onChoose={() => onChange({ onMiss })}
          >
            {missWording[onMiss]}
          </Choice>
        ))}
      </Decision>

      <Decision name="Length of a code">
        <NumberField
          label="Characters"
          unit="letters or digits"
          value={design.codeLength}
          {...limits.codeLength}
          onChange={(codeLength) => onChange({ codeLength })}
        />
      </Decision>

      <Decision name="Making a code">
        {codeRules.map((codes) => (
          <Choice
            key={codes}
            name="codes"
            isChosen={design.codes === codes}
            onChoose={() => onChange({ codes })}
          >
            {codeWording[codes]}
          </Choice>
        ))}
      </Decision>
    </section>
  );
}
