import { useEffect, useState, type ComponentType } from 'react';
import './experiments.css';
import { experiments } from './experiments.ts';

interface ExperimentSlotProps {
  name: string;
  /** Downloads the experiment. Only tests need another way. */
  load?: () => Promise<ComponentType>;
}

type Loaded = { status: 'loading' | 'failed' } | { status: 'ready'; Experiment: ComponentType };

/** The place of an experiment in a lesson. The lesson goes on without it if it can't load. */
export function ExperimentSlot({ name, load = experiments[name] }: ExperimentSlotProps) {
  const [loaded, setLoaded] = useState<Loaded>({ status: 'loading' });

  useEffect(() => {
    let isCurrent = true;
    const show = (next: Loaded) => isCurrent && setLoaded(next);
    if (load) {
      load().then(
        (Experiment) => show({ status: 'ready', Experiment }),
        () => show({ status: 'failed' }),
      );
    } else show({ status: 'failed' });
    return () => {
      isCurrent = false;
    };
  }, [load]);

  if (loaded.status === 'ready') return <loaded.Experiment />;
  return (
    <p className="experiment experiment--missing">
      {loaded.status === 'loading'
        ? 'Loading an experiment…'
        : 'An experiment goes here, but it didn’t load. The lesson makes sense without it.'}
    </p>
  );
}
