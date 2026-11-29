import { VideoJSProvider as VJSP } from "@infinidream/shared/context/video-js.context";

export const VideoJSProvider: React.FC<{
  children?: React.ReactNode;
}> = ({ children }) => <VJSP>{children}</VJSP>;

export default VideoJSProvider;
