import { ToastContainer } from "react-toastify";
import { AUTO_CLOSE_MS } from "../../constants/toast.constants";

export const ToastRoot = () => (
  <ToastContainer
    theme="dark"
    position="bottom-right"
    autoClose={AUTO_CLOSE_MS}
    closeOnClick
    draggable
  />
);
