import { useState } from "react";
import type { InputProps } from "../input/input";
import Input from "../input/input";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";

export const InputPassword = ({ after, ...props }: InputProps) => {
  const [show, setShow] = useState(false);
  const handleShow = () => setShow((val) => !val);

  return (
    <Input
      {...props}
      type={show ? "text" : "password"}
      onClickAfter={handleShow}
      after={
        <>
          {after}
          <FontAwesomeIcon icon={show ? faEyeSlash : faEye} />
        </>
      }
    />
  );
};

export default InputPassword;
