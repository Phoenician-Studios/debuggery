/** The parts of the browser this needs, so tests can stand in for them. */
export interface PageHost {
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  isOnline: () => boolean;
  reload: () => void;
}

const browserHost: PageHost = {
  // Read when it's used, because a browser that blocks storage throws here.
  get storage() {
    return window.sessionStorage;
  },
  isOnline: () => navigator.onLine,
  reload: () => window.location.reload(),
};

/**
 * Downloads a file that a page can't open without, and reloads once if that fails. Every build
 * renames these files, so a tab opened before an update asks for one that's gone, and a reload
 * gets the new names. If the file fails again, the error goes on to the nearest LoadBoundary.
 *
 * Only use it while a page is opening. A reload loses whatever the player has on screen.
 */
export async function loadPageFile<T>(
  name: string,
  load: () => Promise<T>,
  host: PageHost = browserHost,
): Promise<T> {
  const key = `debuggery.reloaded-for.${name}`;
  try {
    const file = await load();
    forget(host, key);
    return file;
  } catch (reason) {
    if (!host.isOnline() || !isFirstFailure(host, key)) throw reason;
    host.reload();
    // Leaves "Loading…" on the screen until the browser starts over.
    return new Promise<never>(() => undefined);
  }
}

/** Notes the failure, too. Without storage we can't tell a first one, so it says no. */
function isFirstFailure(host: PageHost, key: string): boolean {
  try {
    if (host.storage.getItem(key) !== null) return false;
    host.storage.setItem(key, 'yes');
    return true;
  } catch {
    return false;
  }
}

function forget(host: PageHost, key: string): void {
  try {
    host.storage.removeItem(key);
  } catch {
    // Nothing was stored, so there's nothing to forget.
  }
}
