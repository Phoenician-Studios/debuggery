import { useId, useState } from 'react';
import { useMediaQuery } from '../../useMediaQuery.ts';
import { drawCurves, spreadLabels, stepsShown, type Curve } from './curves.ts';
import { describeSteps, describeTime, growths, inputSizes } from './growth.ts';
import './growth.css';

export const growthChartTitle = 'See how they grow';

const startAt = inputSizes.indexOf(10);
const formatSize = (size: number) => size.toLocaleString('en');

/** The usual costs drawn together, for an input size that the reader picks. */
export function GrowthChart() {
  const [position, setPosition] = useState(startAt);
  const sliderId = useId();
  const n = inputSizes[position] ?? 10;

  return (
    <div className="growth">
      <p>
        Move the slider to change the input. The chart always goes up to a little more than{' '}
        <span className="growth__formula">n log n</span>, so watch what happens to the others.
      </p>
      <div className="growth__size">
        <label htmlFor={sliderId}>Input size</label>
        <output htmlFor={sliderId}>n = {formatSize(n)}</output>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={inputSizes.length - 1}
          value={position}
          aria-valuetext={`${formatSize(n)} items`}
          onChange={(event) => setPosition(event.target.valueAsNumber)}
        />
      </div>
      <Plot n={n} />
      <GrowthTable n={n} />
      <p className="growth__note">
        The times assume a hundred million simple steps a second. That’s roughly what a plain loop
        manages in TypeScript or Java, and about ten times what it does in Python.
      </p>
    </div>
  );
}

const margin = { top: 34, right: 86, bottom: 30, left: 8 };
const labelGap = 18;

function Plot({ n }: { n: number }) {
  const isNarrow = useMediaQuery('(width < 40rem)');
  const width = isNarrow ? 340 : 700;
  const height = isNarrow ? 300 : 360;
  const plot = {
    width: width - margin.left - margin.right,
    height: height - margin.top - margin.bottom,
  };
  const curves = drawCurves(n, plot);
  const table = 'The table below has the same numbers.';

  return (
    <svg
      className="growth__plot"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Steps for 1 to ${formatSize(n)} items. ${describeWhoLeaves(curves)} ${table}`}
    >
      <g transform={`translate(${margin.left} ${margin.top})`}>
        <path className="growth__axis" d={`M0 0V${plot.height}H${plot.width}`} />
        <text className="growth__scale" x={6} y={-20}>
          {describeSteps(Math.log10(stepsShown(n)))} steps
        </text>
        <text className="growth__scale" x={0} y={plot.height + 20}>
          1 item
        </text>
        <text className="growth__scale" x={plot.width} y={plot.height + 20} textAnchor="end">
          {formatSize(n)} items
        </text>
        {curves.map(({ growth, points }) => (
          <polyline
            key={growth.id}
            className={`growth__line growth--${growth.id}`}
            points={points}
          />
        ))}
        <CurveLabels curves={curves} plotHeight={plot.height} />
      </g>
    </svg>
  );
}

/** For a reader who can't see the drawing. */
function describeWhoLeaves(curves: readonly Curve[]): string {
  const leaving = curves.filter(({ leavesTop }) => leavesTop).map(({ growth }) => growth.name);
  if (leaving.length === 0) return 'Every cost fits on the chart.';
  return `${leaving.join(' and ')} ${leaving.length === 1 ? 'leaves' : 'leave'} through the top before the end.`;
}

/** A name beside the end of each curve, moved apart where two would overlap. */
function CurveLabels({ curves, plotHeight }: { curves: readonly Curve[]; plotHeight: number }) {
  const atTop = curves.filter(({ leavesTop }) => leavesTop).sort((a, b) => a.end.x - b.end.x);
  const atRight = curves.filter(({ leavesTop }) => !leavesTop).sort((a, b) => a.end.y - b.end.y);
  const acrossTop = spreadLabels(
    atTop.map(({ end }) => end.x),
    58,
    Infinity,
  );
  const downRight = spreadLabels(
    atRight.map(({ end }) => end.y),
    labelGap,
    plotHeight - 4,
  );
  return (
    <>
      {atTop.map((curve, index) => (
        <CurveLabel key={curve.growth.id} curve={curve} x={acrossTop[index] ?? 0} y={-8} />
      ))}
      {atRight.map((curve, index) => (
        <CurveLabel
          key={curve.growth.id}
          curve={curve}
          x={curve.end.x + 8}
          y={downRight[index] ?? 0}
        />
      ))}
    </>
  );
}

function CurveLabel({ curve: { growth }, x, y }: { curve: Curve; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle className={`growth__dot growth--${growth.id}`} cx={4} r={4} />
      <text className="growth__name" x={12} dy="0.35em">
        {growth.name}
      </text>
    </g>
  );
}

function GrowthTable({ n }: { n: number }) {
  return (
    <div className="cost-table" role="region" aria-label="Steps for each cost" tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th scope="col">Cost</th>
            <th scope="col">Steps</th>
            <th scope="col">Time</th>
          </tr>
        </thead>
        <tbody>
          {growths.map((growth) => {
            const steps = growth.log10Steps(n);
            return (
              <tr key={growth.id}>
                <th scope="row">
                  <span className={`growth__key growth--${growth.id}`} aria-hidden="true" />
                  {growth.name}
                  <span className="cost-table__why">{growth.example}</span>
                </th>
                <td>{describeSteps(steps)}</td>
                <td>{describeTime(steps)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
