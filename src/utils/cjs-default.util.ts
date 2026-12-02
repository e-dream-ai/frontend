export const cjsDefault = <T>(imported: T): T =>
  (imported as T & { default?: T }).default ?? imported;
