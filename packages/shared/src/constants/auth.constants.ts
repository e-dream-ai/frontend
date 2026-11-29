export enum ContentType {
  json = "json",
  multipart = "multipart",
  none = "none",
}

export const CONTENT_TYPES = {
  [ContentType.json]: "application/json; charset=UTF-8",
  [ContentType.multipart]: "multipart/form-data",
  [ContentType.none]: "",
} as const satisfies Record<ContentType, string>;

export const getRequestHeaders = ({
  contentType = ContentType.none,
}: {
  contentType?: ContentType;
}): Record<string, string> =>
  contentType === ContentType.none
    ? {}
    : { "Content-type": CONTENT_TYPES[contentType] };

export const JSON_HEADERS = getRequestHeaders({
  contentType: ContentType.json,
});

export const SOCKET_AUTH_ERROR_MESSAGES = {
  UNAUTHORIZED: "UNAUTHORIZED",
};
