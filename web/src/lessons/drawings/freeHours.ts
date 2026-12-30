import type { Look, Scene, Walkthrough } from '../../steps/scene.ts';

const places = {
  Member: { column: 0, row: 0 },
  Application: { column: 2.5, row: 1.5 },
  Model: { column: 5, row: 0 },
  Database: { column: 2.5, row: 3 },
};
type Name = keyof typeof places;

function sceneOf(from: Name, to: Name, text: string, look: Look = 'current'): Scene {
  return {
    boxes: (Object.keys(places) as Name[]).map((id) => ({
      id,
      text: id,
      ...places[id],
      span: 1.9,
      look: id === to ? look : 'plain',
    })),
    links: [{ from, to, text, look: 'current', arrow: true }],
  };
}

export const freeHours: Walkthrough = {
  title: 'Is the telescope free on January 15?',
  steps: [
    {
      says: 'A member asks whether the telescope is free on January 15.',
      scene: sceneOf('Member', 'Application', 'question'),
    },
    {
      says: 'The application sends the question to the model, together with a definition of each tool.',
      scene: sceneOf('Application', 'Model', 'question + tools'),
    },
    {
      says: 'The model can’t know the reservations. It responds with a tool call: find_free_hours, with January 15 as the night.',
      scene: sceneOf('Model', 'Application', 'tool call'),
    },
    {
      says: 'The application checks the call and runs the function, which reads the reservations. The model has no connection to the database.',
      scene: sceneOf('Application', 'Database', 'query'),
    },
    {
      says: 'It sends a second request, with the question, the tool call and the result: 9 PM and 11 PM.',
      scene: sceneOf('Application', 'Model', 'result'),
    },
    {
      says: 'Now the model has what it needs, and responds with text.',
      scene: sceneOf('Model', 'Application', 'text'),
    },
    {
      says: 'There’s no tool call left to run, so the application shows the text to the member.',
      scene: sceneOf('Application', 'Member', 'text'),
    },
  ],
};
