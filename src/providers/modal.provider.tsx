import { ForgotPasswordModal, CreateInviteModal } from "@/components/modals";
import { ModalProvider as StateModalProvider } from "@/context/modal.context";
import useModal from "@/hooks/useModal";
import { ModalRootProvider } from "@infinidream/shared/components/modal/modal-root-provider";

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
    <ModalRootProvider>
      <>
        {state.forgotPasswordModal && (
          <ForgotPasswordModal isOpen={state.forgotPasswordModal} />
        )}
        {state.createInviteModal && (
          <CreateInviteModal isOpen={state.createInviteModal} />
        )}
      </>
      {children}
    </ModalRootProvider>
  );
};

export default ModalProvider;
