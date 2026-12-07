/// <reference types="vite/client" />

declare module "@dragdroptouch/drag-drop-touch" {
  interface DragDropTouchOptions {
    allowDragScroll?: boolean;
    dragImageOpacity?: number;
    dragThresholdPixels?: number;
    isPressHoldMode?: boolean;
    pressHoldDelayMS?: number;
    pressHoldMargin?: number;
    pressHoldThresholdPixels?: number;
    contextMenuDelayMS?: number;
  }

  export function enableDragDropTouch(
    dragRoot?: HTMLElement,
    dropRoot?: HTMLElement,
    options?: DragDropTouchOptions,
  ): void;
}

interface ViteTypeOptions {
  strictImportMetaEnv: unknown;
}

interface ImportMetaEnv {
  readonly VITE_BACKEND_URL?: string;
  readonly VITE_SOCKET_URL?: string;
  readonly VITE_COMMIT_REF: string;
  readonly VITE_BRANCH: string;
  readonly VITE_BUILD_DATE: string;
  readonly VITE_BUGSNAG_API_KEY: string;
  readonly VITE_GA_MEASUREMENT_ID: string;
  readonly VITE_GTM_ID: string;
  readonly VITE_FRONTEND_URL?: string;
  readonly VITE_STUDIO_URL: string;
}
