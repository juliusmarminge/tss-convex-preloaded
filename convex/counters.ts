import { SessionIdArg } from "convex-helpers/server/sessions";
import { mutation, query } from "./_generated/server";

export const get = query({
  args: { ...SessionIdArg },
  handler: async (ctx, args) => {
    console.log(args);
    const counter = await ctx.db
      .query("counters")
      .withIndex("by_session_id", (q) => q.eq("sessionId", args.sessionId))
      .unique();
    return counter?.count ?? 0;
  },
});

export const increment = mutation({
  args: { ...SessionIdArg },
  handler: async (ctx, args) => {
    const counter = await ctx.db
      .query("counters")
      .withIndex("by_session_id", (q) => q.eq("sessionId", args.sessionId))
      .unique();

    if (!counter) {
      await ctx.db.insert("counters", {
        sessionId: args.sessionId,
        count: 1,
      });
    } else {
      await ctx.db.patch(counter._id, {
        count: counter.count + 1,
      });
    }
  },
});
