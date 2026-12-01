import { StudioMessageScreen } from "@/components/studio-message";
import { MainAppActionLink } from "@/components/studio-message.styled";
import { signInPath } from "./main-app";

export const SignInRequired = () => (
  <StudioMessageScreen
    title="Sign in to use Studio"
    action={<MainAppActionLink to={signInPath()}>Sign in</MainAppActionLink>}
  >
    We couldn't confirm your session after sending you to sign in.
  </StudioMessageScreen>
);
