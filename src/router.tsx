import { createRouter } from "@tanstack/react-router";
import {
  ConvexReactSessionHydrationClient,
  getStorage,
  OurConvexProvider,
} from "./lib/convex";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  const convexClient = new ConvexReactSessionHydrationClient(
    import.meta.env.VITE_CONVEX_URL,
    {
      storage: getStorage(),
      sessionId: undefined, // This will be set in `Route<'__root__'>.beforeLoad`
    }
  );

  const router = createRouter({
    routeTree,
    defaultPreload: "intent",
    defaultErrorComponent: (err) => <p>{err.error.stack}</p>,
    defaultNotFoundComponent: () => <p>not found</p>,
    scrollRestoration: true,
    context: {
      convexClient,
    },
    Wrap: (props) => <OurConvexProvider client={convexClient} {...props} />,
  });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
