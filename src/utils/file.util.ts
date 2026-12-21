import type { FileState } from "@infinidream/shared/constants/file.constants";
import { generateFileState } from "@infinidream/shared/utils/file-uploader.util";
import { fromEvent } from "file-selector";
import { COMMON_MIME_TYPES } from "file-selector/mime";
import type { DropzoneOptions } from "react-dropzone";

export const getFilesFromEvent: DropzoneOptions["getFilesFromEvent"] = (
  event,
) => fromEvent(event, { mimeTypes: COMMON_MIME_TYPES });

export const bytesToMegabytes = (bytes: number) => {
  return bytes / 1024 / 1024;
};

export const bytesToKilobytes = (bytes: number) => {
  return bytes / 1024;
};

export const formatFileSize = (bytes: number): string => {
  if (!bytes || bytes === 0) return "0 B";

  const mb = bytesToMegabytes(bytes);

  if (mb < 1) {
    const kb = bytesToKilobytes(bytes);
    return `${Math.round(kb * 10) / 10} KB`;
  }

  return `${Math.round(mb * 10) / 10} MB`;
};

export const bytesToGB = (bytes: number): number => {
  const bytesPerGB = 1024 ** 3; // 2^30 bytes
  return bytes / bytesPerGB;
};

export const GBToBytes = (gb: number): number => {
  const bytesPerGB = 1024 ** 3; // 2^30 bytes
  return gb * bytesPerGB;
};

// Generic function to add files to state
export const createAddFileHandler = ({
  setFiles,
}: {
  setFiles: React.Dispatch<React.SetStateAction<FileState[]>>;
}) => {
  const handleAddFiles = (files: FileList | File | File[]) => {
    const normalizedFiles = Array.isArray(files)
      ? files
      : files instanceof FileList
        ? Array.from(files)
        : [files];

    if (normalizedFiles.length === 0) {
      return;
    }

    setFiles((v) => [
      ...v,
      ...normalizedFiles.map((f) => generateFileState(f)),
    ]);
  };
  return handleAddFiles;
};
