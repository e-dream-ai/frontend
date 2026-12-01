import styled, { css } from "styled-components";

export type AvatarSize = "xs" | "sm" | "md" | "lg";

const AvatarSizes: Record<AvatarSize, ReturnType<typeof css>> = {
  xs: css`
    width: 26px;
    height: 26px;
    font-size: 0.8rem;
  `,
  sm: css`
    width: 42px;
    height: 42px;
    font-size: 1.6rem;
  `,
  md: css`
    width: 60px;
    height: 60px;
    font-size: 2.6rem;
  `,
  lg: css`
    width: 200px;
    height: 200px;
    font-size: 3rem;
  `,
};

const avatarBase = css<{ size: AvatarSize }>`
  ${(props) => AvatarSizes[props.size]}
  border-radius: 100%;
  background-color: rgba(30, 30, 30, 1);
`;

export const StyledAvatar = styled.div<{ url: string; size: AvatarSize }>`
  ${avatarBase}
  background-image: ${(props) => `url(${props.url})`};
  background-size: cover;
  background-position: center;
`;

export const AvatarPlaceholder = styled.div<{ size: AvatarSize }>`
  ${avatarBase}
  display: flex;
  justify-content: center;
  align-items: center;
`;
