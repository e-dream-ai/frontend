import type React from "react";
import { DesktopClientProvider } from "@/context/desktop-client.context";
import { VideoJSProvider } from "@/context/video-js.context";
import { WebClientProvider } from "@/context/web-client.context";
import ModalProvider from "@/providers/modal.provider";
import HighlightContext from "@/providers/highlight.provider";
import SharedProvider from "./shared.provider";

export const withProviders = (
  ...providers: Array<React.FC<{ children?: React.ReactNode }>>
) => {
  return (WrappedComponent: React.FC<{ children?: React.ReactNode }>) =>
    (props: object) =>
      providers.reduceRight(
        (acc, Provider) => {
          return <Provider>{acc}</Provider>;
        },
        <WrappedComponent {...props} />,
      );
};

export const Providers = [
  SharedProvider,
  HighlightContext,
  ModalProvider,
  DesktopClientProvider,
  VideoJSProvider,
  WebClientProvider,
];

export default Providers;
