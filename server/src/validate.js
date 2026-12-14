import { z } from "zod";

const idStr = z.string().min(1).max(100);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

const looseObj = z.object({ id: idStr }).passthrough();

export const pagePatch = z
  .object({
    parentId: idStr.nullable(),
    title: z.string().max(500),
    icon: z.string().max(32).nullable(),
    cover: z.string().max(2000).nullable(),
    font: z.enum(["default", "serif", "mono"]),
    small: z.boolean(),
    full: z.boolean(),
    favorite: z.boolean(),
    props: z.object({ status: z.string().max(50), tag: z.string().max(100), due: z.string().max(10) }).partial(),
    blocks: z.array(looseObj.extend({ type: z.string().max(30) })).max(5000),
    comments: z.array(looseObj).max(1000),
  })
  .partial()
  .strict();

export const pageCreate = pagePatch.extend({ id: idStr.optional() }).strict();

export const taskPatch = z
  .object({
    title: z.string().min(1).max(300),
    subject: z.string().max(100),
    due: z.union([day, z.literal("")]),
    done: z.boolean(),
  })
  .partial()
  .strict();

export const taskCreate = taskPatch
  .extend({ id: idStr.optional(), title: z.string().min(1).max(300) })
  .strict();

export const bumpBody = z.object({ day }).strict();

// One-time import of an existing workspace (e.g. from the browser's localStorage).
export const importBody = z
  .object({
    pages: z.array(pageCreate.extend({ id: idStr })).max(2000),
    tasks: z.array(taskCreate.extend({ id: idStr })).max(5000),
    activity: z.record(day, z.number().int().min(0).max(1_000_000)),
  })
  .strict();
