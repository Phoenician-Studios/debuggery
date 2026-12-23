import { useId } from 'react';
import {
  boxHeight,
  centerOf,
  placeLink,
  placeTag,
  widthOf,
  type Frame,
  type Point,
} from './layout.ts';
import { describeScene, type Scene } from './scene.ts';

const at = ({ x, y }: Point) => ({ transform: `translate(${x}px, ${y}px)` });

/** One step of a walkthrough. Whatever keeps its id glides here from the step before. */
export function StepScene({ scene, frame }: { scene: Scene; frame: Frame }) {
  const arrowId = useId();
  const { boxes, links = [], tags = [] } = scene;
  const boxWithId = new Map(boxes.map((box) => [box.id, box]));

  return (
    <svg
      className="steps__scene"
      viewBox={`0 0 ${frame.width} ${frame.height}`}
      style={{ maxWidth: `${frame.width * 1.4}px` }}
      role="img"
      aria-label={describeScene(scene)}
    >
      <defs>
        <marker
          id={arrowId}
          className="steps__arrow"
          viewBox="0 0 8 8"
          refX={7}
          refY={4}
          markerUnits="userSpaceOnUse"
          markerWidth={10}
          markerHeight={10}
          orient="auto"
        >
          <path d="M0 0L8 4L0 8Z" />
        </marker>
      </defs>
      {links.map(({ from, to, text, look = 'plain', arrow = false }) => {
        const [first, second] = [boxWithId.get(from), boxWithId.get(to)];
        if (!first || !second) return null;
        const { start, end } = placeLink(first, second, frame);
        const line = `M${start.x} ${start.y}L${end.x} ${end.y}`;
        return (
          // A link that moves is drawn again and fades in.
          <g key={`${from} ${to} ${line}`} className={`steps__link steps__link--${look}`}>
            <path d={line} markerEnd={arrow ? `url(#${arrowId})` : undefined} />
            {text && (
              <text x={(start.x + end.x) / 2} y={(start.y + end.y) / 2} dy="0.35em">
                {text}
              </text>
            )}
          </g>
        );
      })}
      {boxes.map((box) => (
        <g
          key={box.id}
          className={`steps__box steps__box--${box.look ?? 'plain'}`}
          style={at(centerOf(box, frame))}
        >
          <rect
            x={-widthOf(box) / 2}
            y={-boxHeight / 2}
            width={widthOf(box)}
            height={boxHeight}
            rx={7}
          />
          <text dy="0.35em">{box.text}</text>
        </g>
      ))}
      {tags.map((tag, index) => {
        const box = boxWithId.get(tag.at);
        if (!box) return null;
        const position = tags.slice(0, index).filter((other) => other.at === tag.at).length;
        return (
          <g key={tag.id} className="steps__tag" style={at(placeTag(box, position, frame))}>
            <text>{tag.text}</text>
          </g>
        );
      })}
    </svg>
  );
}
