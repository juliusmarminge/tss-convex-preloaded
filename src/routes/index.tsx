import { createFileRoute } from "@tanstack/react-router";
import { useSessionMutation } from "convex-helpers/react/sessions";
import { usePreloadedQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const preloadedCount = await context.convexClient.preloadSessionQuery(
      api.counters.get
    );

    return { preloadedCount };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const preloadedCount = Route.useLoaderData({
    select: (data) => data.preloadedCount,
  });
  const count = usePreloadedQuery(preloadedCount);
  const increment = useSessionMutation(api.counters.increment);

  return (
    <main>
      <h1>Count: {count}</h1>
      <button onClick={() => increment()}>Increment</button>
    </main>
  );
}
