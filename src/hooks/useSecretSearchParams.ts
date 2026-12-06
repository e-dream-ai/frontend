import { useEffect, useMemo } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { z } from "zod";

const STORAGE_PREFIX = "url-secrets:";

const secretsSchema = z.record(z.string(), z.string());

type StoredSecrets = z.infer<typeof secretsSchema>;

type Secrets<Name extends string> = Partial<Record<Name, string>>;

const readStored = (pathname: string): StoredSecrets => {
  try {
    const raw = sessionStorage.getItem(STORAGE_PREFIX + pathname);
    const stored = secretsSchema.safeParse(raw ? JSON.parse(raw) : null);
    return stored.success ? stored.data : {};
  } catch {
    return {};
  }
};

const store = (pathname: string, secrets: Secrets<string>) => {
  try {
    sessionStorage.setItem(STORAGE_PREFIX + pathname, JSON.stringify(secrets));
  } catch {
    return;
  }
};

const pick = <Name extends string>(
  source: StoredSecrets,
  names: readonly Name[],
): Secrets<Name> =>
  Object.fromEntries(
    names.flatMap((name) =>
      Object.hasOwn(source, name) ? [[name, source[name]]] : [],
    ),
  ) as Secrets<Name>;

export const useSecretSearchParams = <Name extends string>(
  names: readonly Name[],
): Secrets<Name> => {
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const hasSecretsInUrl = names.some((name) => searchParams.has(name));

  const secrets = useMemo(
    () =>
      pick(
        hasSecretsInUrl
          ? Object.fromEntries(searchParams)
          : readStored(pathname),
        names,
      ),
    [hasSecretsInUrl, names, pathname, searchParams],
  );

  useEffect(() => {
    if (!hasSecretsInUrl) return;

    store(pathname, secrets);
    setSearchParams(
      (current) => {
        const stripped = new URLSearchParams(current);
        names.forEach((name) => stripped.delete(name));
        return stripped;
      },
      { replace: true },
    );
  }, [hasSecretsInUrl, names, pathname, secrets, setSearchParams]);

  return secrets;
};
