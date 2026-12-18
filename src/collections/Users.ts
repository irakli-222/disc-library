import type { CollectionConfig } from 'payload'

/** Admin users for /admin only. Colleagues on the website don't log in. */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email' },
  auth: true,
  fields: [],
}
