import { createContext, useContext } from "react";
import { Link } from "react-router-dom";

const MainAppOriginContext = createContext<string | undefined>(undefined);

export const MainAppOriginProvider = MainAppOriginContext.Provider;

type MainAppLinkProps = Omit<React.ComponentProps<"a">, "href"> & {
  to: string;
};

export const MainAppLink = ({ to, ...props }: MainAppLinkProps) => {
  const origin = useContext(MainAppOriginContext);

  return origin ? (
    <a href={new URL(to, origin).href} {...props} />
  ) : (
    <Link to={to} {...props} />
  );
};
