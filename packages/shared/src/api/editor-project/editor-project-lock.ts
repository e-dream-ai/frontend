import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import { axiosClient } from "../../client/axios.client";
import { JSON_HEADERS } from "../../constants/auth.constants";

export const LOCK_HEARTBEAT_MS = 30_000;

const SESSION_ID_KEY = "editor-session-id";

const readSessionId = () => {
  try {
    const stored = window.sessionStorage.getItem(SESSION_ID_KEY);
    if (stored) return stored;

    const created = uuidv4();
    window.sessionStorage.setItem(SESSION_ID_KEY, created);
    return created;
  } catch {
    return uuidv4();
  }
};

export const EDITOR_SESSION_ID = readSessionId();

export type EditorProjectLockState = {
  uuid: string;
  lockedBy: string | null;
  lockedAt: string | null;
};

export class EditorProjectLockedError extends Error {
  readonly lockedAt?: string | null;

  constructor(lockedAt?: string | null) {
    super("This project is already open somewhere else.");
    this.name = "EditorProjectLockedError";
    this.lockedAt = lockedAt;
  }
}

export const isProjectLocked = (
  error: unknown,
): error is EditorProjectLockedError =>
  error instanceof EditorProjectLockedError;

type LockedBody = { data?: { lock?: { lockedAt?: string | null } } };

export const toLockedError = (error: unknown) =>
  axios.isAxiosError<LockedBody>(error) && error.response?.status === 423
    ? new EditorProjectLockedError(error.response.data?.data?.lock?.lockedAt)
    : undefined;

const lockPath = (uuid: string) => `/v2/editor-projects/${uuid}/lock`;

export const claimEditorProjectLock = async (uuid: string, force = false) => {
  try {
    await axiosClient.put(
      lockPath(uuid),
      { sessionId: EDITOR_SESSION_ID, force },
      { headers: JSON_HEADERS },
    );
  } catch (error) {
    throw toLockedError(error) ?? error;
  }
};

export const releaseEditorProjectLock = (uuid: string) =>
  axiosClient.delete(lockPath(uuid), {
    params: { sessionId: EDITOR_SESSION_ID },
  });

export const releaseEditorProjectLockOnUnload = (uuid: string) => {
  void axiosClient
    .delete(lockPath(uuid), {
      params: { sessionId: EDITOR_SESSION_ID },
      adapter: "fetch",
      fetchOptions: { keepalive: true },
    })
    .catch(() => {});
};
