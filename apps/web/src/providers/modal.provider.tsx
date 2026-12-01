import { ForgotPasswordModal, CreateInviteModal } from "@/components/modals";
import { ModalProvider as StateModalProvider } from "@/context/modal.context";
import useModal from "@/hooks/useModal";

export const ModalProvider: React.FC<{
  children?: React.ReactNode;
}> = ({ children }) => (
  <StateModalProvider>
    <StyledModalProviderWrapper>{children}</StyledModalProviderWrapper>
  </StateModalProvider>
);

export const StyledModalProviderWrapper: React.FC<{
  children?: React.ReactNode;
}> = ({ children }) => {
  const { state } = useModal();
  return (
    <>
      {state.forgotPasswordModal && (
        <ForgotPasswordModal isOpen={state.forgotPasswordModal} />
      )}
      {state.createInviteModal && (
        <CreateInviteModal isOpen={state.createInviteModal} />
      )}
      {children}
    </>
  );
};

export default ModalProvider;
