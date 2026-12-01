import { Button } from "../button/button";
import { Modal } from "../modal/modal";
import { Row } from "../row/row";
import { useTranslation } from "react-i18next";
import type { ConfirmModalTypes } from "../../types/modal.types";
import { VoidFunction } from "../../utils/function.util";

export const ConfirmModal: React.FC<ConfirmModalTypes> = ({
  isOpen = false,
  isConfirming = false,
  title,
  onConfirm = VoidFunction,
  confirmText,
  confirmButtonType = "primary",
  confirmDisabled = false,
  onCancel = VoidFunction,
  text,
  cancelText,
}) => {
  const { t } = useTranslation();
  const hasCancel = cancelText !== "";
  const whenIdle = (action: () => void) =>
    isConfirming ? VoidFunction : action;

  return (
    <Modal
      size="sm"
      title={title ?? t("modal.confirm.title")}
      isOpen={isOpen}
      hideModal={whenIdle(onCancel)}
    >
      <Row>{text}</Row>

      <Row justifyContent="flex-end">
        {hasCancel && (
          <Button disabled={isConfirming} onClick={whenIdle(onCancel)}>
            {cancelText ?? t("modal.confirm.cancel")}
          </Button>
        )}
        <Button
          buttonType={confirmButtonType}
          isLoading={isConfirming}
          disabled={confirmDisabled}
          ml={hasCancel ? "1rem" : "0"}
          onClick={whenIdle(onConfirm)}
        >
          {confirmText ?? t("modal.confirm.confirm")}
        </Button>
      </Row>
    </Modal>
  );
};
