import { Choice, Decision } from '../../fields/Decision.tsx';
import { NumberField } from '../../fields/NumberField.tsx';
import { Cost } from '../lab/Cost.tsx';
import { costOf, limits, prices, type Design } from './design.ts';
import { budget } from './targets.ts';
import {
  acknowledgeWording,
  beforeAnswerWording,
  failureWording,
  handoverWording,
  repeatWording,
} from './wording.ts';

interface DesignFormProps {
  design: Design;
  onChange: (change: Partial<Design>) => void;
}

export function DesignForm({ design, onChange }: DesignFormProps) {
  return (
    <section className="design-form" aria-labelledby="design-heading">
      <h3 id="design-heading">Your design</h3>
      <Cost cost={costOf(design)} budget={budget} period="afternoon" />

      <Decision name="Before the shop says “order confirmed”">
        <Choices
          name="before-answer"
          wording={beforeAnswerWording}
          chosen={design.beforeAnswer}
          onChoose={(beforeAnswer) => onChange({ beforeAnswer })}
        />
      </Decision>

      {design.beforeAnswer === 'everything' && (
        <p>Nothing goes on the queue yet, so the decisions below make no difference.</p>
      )}

      <Decision
        name="Getting a job onto the queue"
        about="The order is in the database and the queue is another system. Either can fail on its own."
      >
        <Choices
          name="handover"
          wording={handoverWording}
          chosen={design.handover}
          onChoose={(handover) => onChange({ handover })}
        />
      </Decision>

      <Decision name="Workers" about="Each does one job at a time.">
        <NumberField
          label="How many"
          unit={`$${prices.worker} each`}
          value={design.workers}
          {...limits.workers}
          onChange={(workers) => onChange({ workers })}
        />
      </Decision>

      <Decision
        name="When a worker acknowledges a job"
        about="Then the queue deletes it. A job without an acknowledgement goes to another worker."
      >
        <Choices
          name="acknowledge"
          wording={acknowledgeWording}
          chosen={design.acknowledge}
          onChoose={(acknowledge) => onChange({ acknowledge })}
        />
      </Decision>

      <Decision name="When a job fails" about="This only helps with jobs that the queue still has.">
        <Choices
          name="on-failure"
          wording={failureWording}
          chosen={design.onFailure}
          onChoose={(onFailure) => onChange({ onFailure })}
        />
      </Decision>

      <Decision
        name="Before a worker sends an email"
        about="It can’t tell whether another worker had the same job."
      >
        <Choices
          name="on-repeat"
          wording={repeatWording}
          chosen={design.onRepeat}
          onChoose={(onRepeat) => onChange({ onRepeat })}
        />
      </Decision>
    </section>
  );
}

interface ChoicesProps<Id extends string> {
  name: string;
  wording: Record<Id, string>;
  chosen: Id;
  onChoose: (id: Id) => void;
}

function Choices<Id extends string>({ name, wording, chosen, onChoose }: ChoicesProps<Id>) {
  return (Object.keys(wording) as Id[]).map((id) => (
    <Choice key={id} name={name} isChosen={chosen === id} onChoose={() => onChoose(id)}>
      {wording[id]}
    </Choice>
  ));
}
