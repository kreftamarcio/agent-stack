"use server"

import { and, desc, eq } from "drizzle-orm"
import { z } from "zod"
import { db } from "@/lib/db"
import { savedSearches } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import type { FeedParams } from "./feed"

export type SavedSearch = {
  id: number
  name: string
  params: FeedParams
}

export async function getSavedSearches(): Promise<SavedSearch[]> {
  const userId = await getUserId()
  const rows = await db
    .select()
    .from(savedSearches)
    .where(eq(savedSearches.userId, userId))
    .orderBy(desc(savedSearches.createdAt))
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    params: r.params as FeedParams,
  }))
}

export async function saveSearch(name: string, params: FeedParams): Promise<void> {
  const userId = await getUserId()
  const parsedName = z.string().min(1).max(80).parse(name.trim())
  await db.insert(savedSearches).values({ userId, name: parsedName, params })
}

export async function deleteSavedSearch(id: number): Promise<void> {
  const userId = await getUserId()
  await db
    .delete(savedSearches)
    .where(and(eq(savedSearches.id, id), eq(savedSearches.userId, userId)))
}
