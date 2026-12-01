import { useContext } from "react";
import DesktopPresenceContext from "../context/desktop-presence.context";

export const useDesktopPresence = () => useContext(DesktopPresenceContext);
