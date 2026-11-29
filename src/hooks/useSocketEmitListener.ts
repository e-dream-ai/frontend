import { useEffect } from "react";
import useSocket from "@infinidream/shared/hooks/useSocket";
import { EmitListener } from "@infinidream/shared/types/socket.types";

export const useSocketEmitListener = (callback: EmitListener) => {
  const { addEmitListener, removeEmitListener } = useSocket();

  useEffect(() => {
    addEmitListener(callback);
    return () => removeEmitListener(callback);
  }, [callback, addEmitListener, removeEmitListener]);
};
