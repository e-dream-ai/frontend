import type { VoidFunctionType } from "../types/function.types";

export const VoidFunction: VoidFunctionType = () => ({});

export const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));
