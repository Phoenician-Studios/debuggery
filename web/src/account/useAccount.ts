import { useCallback, useEffect, useRef, useState } from 'react';
import type { Profile } from '../../../shared/profile.ts';
import { holdsProgress } from '../progress-sync/browserProgress.ts';
import { BlockedError, progressApi, SignedOutError } from '../progress-sync/progressApi.ts';
import { syncProgress } from '../progress-sync/syncProgress.ts';
import { noteReset, updateSyncRecord, type SyncRecord } from '../progress-sync/syncRecord.ts';
import type { KeyValueStore } from '../storage/store.ts';
import {
  deleteAccount,
  fetchSession,
  saveProfile,
  signOut,
  signOutEverywhere,
  type Player,
  type Session,
} from './session.ts';

/** Limited means that an admin has limited or blocked the account, so it keeps nothing new. */
export type SaveStatus = 'saving' | 'saved' | 'waiting' | 'limited';

export interface Account {
  /**
   * Null until the API answers, and while it can't be reached. Somebody who was signed in before
   * that stays signed in.
   */
  session: Session | null;
  /** Until the API has answered for the first time, or couldn't be reached. */
  isLookingUp: boolean;
  saveStatus: SaveStatus;
  /** Goes up each time the account or another tab has changed the progress in the store. */
  storeVersion: number;
  /** Saves what's in the store. Safe to call often, and when nobody is signed in. */
  save: () => void;
  /** Clears the account as well, now or once it can be reached. */
  reset: () => void;
  /** Saves the name and avatar the player chose. Resolves to whether that worked. */
  saveProfile: (profile: Profile) => Promise<boolean>;
  /** Resolves to whether the session ended. */
  signOut: () => Promise<boolean>;
  /** Ends the player's sessions in every browser. Resolves to whether that worked. */
  signOutEverywhere: () => Promise<boolean>;
  /** Deletes the account and everything in it. Resolves to whether it's gone. */
  deleteAccount: () => Promise<boolean>;
}

/** Changes what the page knows about whoever is signed in. */
const withPlayer = (change: Partial<Player>) => (session: Session | null) =>
  session && { ...session, player: session.player && { ...session.player, ...change } };

/** Who is signed in, and keeping their progress the same here as in their account. */
export function useAccount(store: KeyValueStore): Account {
  const [session, setSession] = useState<Session | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(true);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saving');
  const [storeVersion, setStoreVersion] = useState(0);
  /** One sync at a time. Anything that comes up during one is left for a second. */
  const work = useRef({ isRunning: false, isWaiting: false });

  /** Shows that nobody is signed in. The progress here stays. */
  const dropPlayer = useCallback(
    (change: Partial<SyncRecord> = {}) => {
      updateSyncRecord(store, { ...change, isSignedIn: false });
      setSession((current) => current && { ...current, player: null });
    },
    [store],
  );

  const sync = useCallback(
    async (player: Player) => {
      if (player.standing === 'blocked') {
        setSaveStatus('limited');
        return;
      }
      if (work.current.isRunning) {
        work.current.isWaiting = true;
        return;
      }
      work.current.isRunning = true;
      setSaveStatus('saving');
      try {
        let standing;
        do {
          work.current.isWaiting = false;
          standing = await syncProgress(store, progressApi, player);
        } while (work.current.isWaiting);
        setSaveStatus(standing === 'active' ? 'saved' : 'limited');
        if (standing !== player.standing) setSession(withPlayer({ standing }));
        setStoreVersion((version) => version + 1);
      } catch (error) {
        setSaveStatus(error instanceof BlockedError ? 'limited' : 'waiting');
        if (error instanceof BlockedError) setSession(withPlayer({ standing: 'blocked' }));
        if (error instanceof SignedOutError) dropPlayer();
      } finally {
        work.current.isRunning = false;
      }
    },
    [store, dropPlayer],
  );

  useEffect(() => {
    const catchUp = () =>
      void fetchSession().then((found) => {
        setIsLookingUp(false);
        // Without an answer, a player stays signed in. Nobody else is asked to sign in until it's back.
        setSession((current) => found ?? (current?.player ? current : null));
        if (!found) return;
        if (found.player) void sync(found.player);
        else updateSyncRecord(store, { isSignedIn: false });
      });
    catchUp();
    window.addEventListener('online', catchUp);
    return () => window.removeEventListener('online', catchUp);
  }, [store, sync]);

  useEffect(() => {
    // A tab that kept showing old scores would save them again after a reset in another one.
    const followOtherTabs = ({ key }: StorageEvent) => {
      if (holdsProgress(key)) setStoreVersion((version) => version + 1);
    };
    window.addEventListener('storage', followOtherTabs);
    return () => window.removeEventListener('storage', followOtherTabs);
  }, []);

  const player = session?.player ?? null;
  const save = useCallback(() => {
    if (player) void sync(player);
  }, [player, sync]);

  /** Shows the player as signed out once the server agrees. */
  async function leave(
    request: () => Promise<boolean>,
    change: Partial<SyncRecord> = {},
  ): Promise<boolean> {
    const hasLeft = await request();
    if (hasLeft) dropPlayer(change);
    return hasLeft;
  }

  async function changeProfile(profile: Profile): Promise<boolean> {
    const outcome = await saveProfile(profile);
    if (outcome === 'signed-out') dropPlayer();
    if (outcome === 'saved') {
      setSession(withPlayer(profile));
    }
    return outcome === 'saved';
  }

  return {
    session,
    isLookingUp,
    saveStatus,
    storeVersion,
    save,
    reset: () => {
      noteReset(store, player);
      save();
    },
    saveProfile: changeProfile,
    signOut: () => leave(signOut),
    signOutEverywhere: () => leave(signOutEverywhere),
    // With no reset to compare, progress here joins a new account if the player makes one.
    deleteAccount: () => leave(deleteAccount, { lastResetId: null, pendingResetId: null }),
  };
}
