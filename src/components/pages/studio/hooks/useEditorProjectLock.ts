import { useCallback, useEffect, useReducer, useRef } from "react";
import Bugsnag from "@bugsnag/js";
import useSocket from "@infinidream/shared/hooks/useSocket";
import {
  EDITOR_PROJECT_LOCK_EVENT,
  JOIN_EDITOR_PROJECT_EVENT,
  LEAVE_EDITOR_PROJECT_EVENT,
} from "@infinidream/shared/constants/remote-control.constants";
import {
  claimEditorProjectLock,
  EDITOR_SESSION_ID,
  EditorProjectLockState,
  isProjectLocked,
  LOCK_HEARTBEAT_MS,
  releaseEditorProjectLock,
  releaseEditorProjectLockOnUnload,
} from "@infinidream/shared/api/editor-project/editor-project-lock";

export type ProjectLockStatus = "idle" | "claiming" | "held" | "blocked";

type LockState = {
  status: ProjectLockStatus;
  lockedAt: string | null;
  interrupted: boolean;
};

type LockAction =
  | { type: "claiming" }
  | { type: "held" }
  | { type: "blocked"; lockedAt: string | null };

const INITIAL_STATE: LockState = {
  status: "idle",
  lockedAt: null,
  interrupted: false,
};

const lockReducer = (state: LockState, action: LockAction): LockState => {
  switch (action.type) {
    case "claiming":
      return { ...INITIAL_STATE, status: "claiming" };
    case "held":
      return { status: "held", lockedAt: null, interrupted: false };
    case "blocked":
      return {
        status: "blocked",
        lockedAt: action.lockedAt,
        interrupted: state.interrupted || state.status === "held",
      };
  }
};

export const useEditorProjectLock = (projectUuid?: string) => {
  const { socket } = useSocket();
  const [lock, dispatch] = useReducer(lockReducer, INITIAL_STATE);
  const interruptedRef = useRef(lock.interrupted);

  useEffect(() => {
    interruptedRef.current = lock.interrupted;
  });

  const claim = useCallback(async (uuid: string, force = false) => {
    try {
      await claimEditorProjectLock(uuid, force);
      dispatch({ type: "held" });
    } catch (error) {
      if (isProjectLocked(error)) {
        dispatch({ type: "blocked", lockedAt: error.lockedAt ?? null });
        return;
      }
      Bugsnag.notify(error as Error);
      dispatch({ type: "held" });
    }
  }, []);

  useEffect(() => {
    if (!projectUuid) return;

    const release = () => releaseEditorProjectLockOnUnload(projectUuid);
    window.addEventListener("pagehide", release);

    return () => {
      window.removeEventListener("pagehide", release);
      void releaseEditorProjectLock(projectUuid).catch(() => {});
    };
  }, [projectUuid]);

  useEffect(() => {
    if (!socket || !projectUuid) return;

    const join = () =>
      socket.emit(JOIN_EDITOR_PROJECT_EVENT, {
        uuid: projectUuid,
        sessionId: EDITOR_SESSION_ID,
      });

    const onLockChange = (state: EditorProjectLockState) => {
      if (state.uuid !== projectUuid) return;

      if (!state.lockedBy) {
        if (!interruptedRef.current && document.visibilityState === "visible") {
          void claim(projectUuid);
        }
        return;
      }

      if (state.lockedBy === EDITOR_SESSION_ID) {
        dispatch({ type: "held" });
        return;
      }

      dispatch({ type: "blocked", lockedAt: state.lockedAt });
    };

    join();
    socket.on("connect", join);
    socket.on(EDITOR_PROJECT_LOCK_EVENT, onLockChange);

    return () => {
      socket.off("connect", join);
      socket.off(EDITOR_PROJECT_LOCK_EVENT, onLockChange);
      socket.emit(LEAVE_EDITOR_PROJECT_EVENT, { uuid: projectUuid });
    };
  }, [socket, projectUuid, claim]);

  useEffect(() => {
    if (!projectUuid) return;

    dispatch({ type: "claiming" });
    void claim(projectUuid);
  }, [projectUuid, claim]);

  const held = lock.status === "held";

  useEffect(() => {
    if (!projectUuid || !held) return;

    const timer = setInterval(() => void claim(projectUuid), LOCK_HEARTBEAT_MS);
    return () => clearInterval(timer);
  }, [projectUuid, held, claim]);

  const takeOver = useCallback(() => {
    if (!projectUuid) return;
    void claim(projectUuid, true);
  }, [projectUuid, claim]);

  return { ...(projectUuid ? lock : INITIAL_STATE), takeOver };
};
