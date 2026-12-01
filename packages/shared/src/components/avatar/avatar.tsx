import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import type { AvatarSize } from "./avatar.styled";
import { AvatarPlaceholder, StyledAvatar } from "./avatar.styled";

export const Avatar: React.FC<{
  children?: React.ReactNode;
  url?: string;
  size: AvatarSize;
}> = ({ children, url, size }) =>
  url ? (
    <StyledAvatar size={size} url={url}>
      {children}
    </StyledAvatar>
  ) : (
    <AvatarPlaceholder size={size}>
      <FontAwesomeIcon icon={faUser} />
    </AvatarPlaceholder>
  );
