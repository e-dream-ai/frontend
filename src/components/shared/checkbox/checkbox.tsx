import type React from "react";
import { InputError, InputGroup } from "../input/input.styled";
import {
  CheckboxContainer,
  CheckboxLabel,
  CheckboxRow,
  StyledCheckbox,
} from "./checkbox.styled";

type CheckboxProps = React.ComponentProps<"input"> & {
  error?: string;
};

export const Checkbox = ({ children, error, ...props }: CheckboxProps) => (
  <InputGroup>
    <CheckboxRow>
      <CheckboxContainer>
        <StyledCheckbox type="checkbox" {...props} />
        <span />
      </CheckboxContainer>
      <CheckboxLabel>{children}</CheckboxLabel>
    </CheckboxRow>
    {error && <InputError>{error}</InputError>}
  </InputGroup>
);

export default Checkbox;
