import { vSessionId } from "convex-helpers/server/sessions";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  counters: defineTable({
    sessionId: vSessionId,
    count: v.number(),
  }).index("by_session_id", ["sessionId"]),
});
