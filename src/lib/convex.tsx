import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import {
  ConvexReactSessionClient,
  SessionProvider,
  type SessionArgsArray,
} from "convex-helpers/react/sessions";
import type { SessionId } from "convex-helpers/server/sessions";
import { ConvexProvider, type Preloaded } from "convex/react";
import {
  getFunctionName,
  type ArgsAndOptions,
  type FunctionArgs,
  type FunctionReference,
} from "convex/server";
import { convexToJson } from "convex/values";
import * as Cookies from "cookie-es";
import { useEffect, useState } from "react";

export class ConvexReactSessionHydrationClient extends ConvexReactSessionClient {
  async preloadQuery<Query extends FunctionReference<"query">>(
    query: Query,
    ...args: ArgsAndOptions<Query, {}>
  ): Promise<Preloaded<Query>> {
    const fnArgs = args[0] ?? {};
    const value = await this.query(query, fnArgs);

    const preloaded = {
      _name: getFunctionName(query),
      _argsJSON: convexToJson(fnArgs),
      _valueJSON: convexToJson(value),
    };
    return preloaded as any;
  }

  async preloadSessionQuery<Query extends FunctionReference<"query">>(
    query: Query,
    ...args: SessionArgsArray<Query>
  ): Promise<Preloaded<Query>> {
    const newArgs = {
      ...args[0],
      sessionId: this.getSessionId(),
    } as FunctionArgs<Query>;

    return this.preloadQuery(query, newArgs);
  }
}

export const getStorage = createIsomorphicFn()
  .server(() => ({
    getItem: (key: string): string | null => {
      return getCookie(key) ?? null;
    },
    setItem: (key: string, value: string): void => {
      setCookie(key, value, { httpOnly: false });
    },
  }))
  .client(() => ({
    getItem: (key: string): string | null => {
      return Cookies.parse(document.cookie)[key] ?? null;
    },
    setItem: (key: string, value: string): void => {
      document.cookie = Cookies.serialize(key, value, { httpOnly: false });
    },
  }));

function useStorage(key: string, initialValue: SessionId | undefined) {
  const storage = getStorage();
  const [value, setValue] = useState<SessionId | undefined>(initialValue);
  useEffect(() => {
    if (value) {
      storage.setItem(key, value);
    }
  }, [value]);

  return [value, setValue] as const;
}

export function OurConvexProvider({
  children,
  client,
}: {
  children: React.ReactNode;
  client: ConvexReactSessionHydrationClient;
}) {
  return (
    <ConvexProvider client={client}>
      <SessionProvider useStorage={useStorage}>{children}</SessionProvider>
    </ConvexProvider>
  );
}
