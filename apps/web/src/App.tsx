import "@szhsin/react-menu/dist/index.css";
import "@szhsin/react-menu/dist/transitions/slide.css";
import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { ToastRoot } from "@infinidream/shared/components/toast-root/toast-root";
import { router } from "@/routes/router";

const App = () => {
  /**
   * Unregister document events to allow dragover
   */
  const unregisterDocumentEvents = () => {
    document.addEventListener("dragover", (event) => {
      event.preventDefault();
    });
  };

  useEffect(() => {
    unregisterDocumentEvents();
  }, []);

  return (
    <>
      <ToastRoot />
      <RouterProvider router={router} />
    </>
  );
};

export default App;
