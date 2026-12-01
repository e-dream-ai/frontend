import React, { useId } from "react";
import { Text, Title } from "./project-dialog.styled";
import { Screen, Wrapper } from "./studio-message.styled";

type StudioMessageProps = {
  title: string;
  children: React.ReactNode;
  action: React.ReactNode;
};

export const StudioMessage = ({
  title,
  children,
  action,
}: StudioMessageProps) => {
  const titleId = useId();

  return (
    <Wrapper as="section" aria-labelledby={titleId}>
      <Title id={titleId}>{title}</Title>
      <Text>{children}</Text>
      {action}
    </Wrapper>
  );
};

export const StudioMessageScreen = (props: StudioMessageProps) => (
  <Screen>
    <StudioMessage {...props} />
  </Screen>
);
