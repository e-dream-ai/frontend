import styled from "styled-components";
import { ModalProvider } from "styled-react-modal";

const ModalBackground = styled.div`
  display: flex;
  position: fixed;
  top: 0px;
  left: 0px;
  width: 100vw;
  height: 100vh;
  z-index: 99;
  align-items: center;
  -webkit-box-align: center;
  -webkit-box-pack: center;
  justify-content: center;
  background-color: rgba(58, 58, 58, 0.8);
`;

export const ModalRootProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <ModalProvider backgroundComponent={ModalBackground}>
    {children}
  </ModalProvider>
);
