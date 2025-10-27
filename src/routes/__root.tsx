/// <reference types="vite/client" />
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import type { SessionId } from "convex-helpers/server/sessions";
import * as React from "react";
import { ConvexReactSessionHydrationClient } from "../lib/convex";

const upsertConvexSessionId = createServerFn().handler(() => {
  const existingSessionId = getCookie("convex-session-id");
  if (existingSessionId) return existingSessionId;
  const newSessionId = crypto.randomUUID();
  setCookie("convex-session-id", newSessionId);
  return newSessionId;
});

export const Route = createRootRouteWithContext<{
  convexClient: ConvexReactSessionHydrationClient;
}>()({
  beforeLoad: async ({ context }) => {
    const convexSessionId = await upsertConvexSessionId();
    context.convexClient.setSessionId(convexSessionId as SessionId);
  },
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <TanStackRouterDevtools position="bottom-right" />
        <Scripts />
      </body>
    </html>
  );
}
