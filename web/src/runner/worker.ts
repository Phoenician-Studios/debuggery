import { execute } from './execute.ts';
import type { Project } from './project.ts';

/** The Worker's side of `runProject`: one project in, a stream of events out. */
self.addEventListener('message', ({ data }: MessageEvent<Project>) => {
  void execute(data, {
    report: (event) => self.postMessage(event),
    onStrayError: (listener) => {
      self.addEventListener('unhandledrejection', (event) => {
        event.preventDefault();
        listener(event.reason);
      });
      self.addEventListener('error', (event) => {
        event.preventDefault();
        listener(event.error);
      });
    },
  });
});
