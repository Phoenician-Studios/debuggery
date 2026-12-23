import type { Ref } from 'react';
import { CodeText } from '../bug-hunt/CodeText.tsx';
import { scoringRules } from '../bug-hunt/scoring.ts';
import { levelHref } from '../bug-hunt/useHashRoute.ts';
import { ColoredText } from '../code/ColoredText.tsx';
import type { ColoredLine } from '../code/coloredLine.ts';
import { FileTab } from '../code/FileTab.tsx';
import { StarGlyph } from '../galaxy/StarGlyph.tsx';
import type { LevelSummary } from '../levels/recording.ts';
import { learnHref, problemsHref } from '../practice/practiceRoute.ts';
import { sampleBug } from './sampleBug.ts';
import './welcome.css';

interface HowItWorksProps {
  firstLevel: LevelSummary;
  headingRef: Ref<HTMLHeadingElement>;
}

/** What a Level is like and what else is here, below the map until the first Level is solved. */
export function HowItWorks({ firstLevel, headingRef }: HowItWorksProps) {
  return (
    <div className="welcome">
      <section aria-labelledby="how-it-works">
        <h2 id="how-it-works" ref={headingRef} tabIndex={-1}>
          How it works
        </h2>
        <ol className="welcome__steps">
          <li>
            <h3>Read the bug report</h3>
            <p>It says what a customer or a teammate saw go wrong.</p>
            <blockquote className="welcome__report">{sampleBug.report}</blockquote>
          </li>
          <li>
            <h3>Find the line</h3>
            <p>
              Click the line you think is wrong. A Probe shows what happened when the code ran, and
              costs {scoringRules.perProbe} points.
            </p>
            <figure className="code-file">
              <figcaption>
                <FileTab name={sampleBug.file} />
              </figcaption>
              <SampleLine number={1} line={sampleBug.before} />
              <p className="probe">
                <span className="probe__label">🔍 {sampleBug.probe.label}</span>{' '}
                <code>{sampleBug.probe.value}</code>
              </p>
              <SampleLine number={2} line={sampleBug.fault} isFault />
              <SampleLine number={3} line={sampleBug.after} />
            </figure>
          </li>
          <li>
            <h3>Choose the fix</h3>
            <p>Several look right. We ran them all against tests, and only one passes.</p>
            <div className="welcome__fix">
              <strong>{sampleBug.fix.summary}</strong>
              <code>
                <ColoredText line={sampleBug.fix.line} />
              </code>
              <span className="welcome__lit">
                <StarGlyph difficulty="easy" isLit isPerfect /> Solved, and its star lights up
              </span>
            </div>
          </li>
        </ol>
        <a className="button" href={levelHref(firstLevel.id)}>
          Try the first one →
        </a>
      </section>

      <section aria-labelledby="what-else">
        <h2 id="what-else">What else is here</h2>
        <ul className="welcome__others">
          <li>
            <a href={problemsHref}>Problems</a>
            <p>
              Write a function yourself. Its tests run in your browser and tell you what’s missing.
            </p>
          </li>
          <li>
            <a href={learnHref}>Learn</a>
            <p>Short lessons on languages, frameworks and the math behind everyday code.</p>
          </li>
        </ul>
        <p className="welcome__terms">
          It’s all free, and you don’t need an account. Your progress is saved in this browser.
        </p>
      </section>
    </div>
  );
}

function SampleLine({
  number,
  line,
  isFault = false,
}: {
  number: number;
  line: ColoredLine;
  isFault?: boolean;
}) {
  return (
    <div className={isFault ? 'code-line code-line--fault' : 'code-line'}>
      <span className="code-line__number" aria-hidden="true">
        {number}
      </span>
      <code className="code-line__text">
        <CodeText text={line.map(([text]) => text).join('')} colored={line} />
      </code>
    </div>
  );
}
