import type { CollectionConfig } from 'payload'

import { CONDITIONS, PLATFORMS, STATUSES, TYPES } from '../lib/rules'

const authenticated = ({ req: { user } }: { req: { user: unknown } }) => Boolean(user)

const labels: Record<string, string> = {
  ps5: 'PS5',
  ps4: 'PS4',
  'xbox-series': 'Xbox Series X|S',
  'xbox-one': 'Xbox One',
  lend: 'Lend',
  give: 'Give away',
  swap: 'Swap',
  'like-new': 'Like new',
  good: 'Good',
  scratched: 'Scratched but works',
  available: 'On the shelf',
  out: 'On loan',
  gone: 'Given away / swapped',
}
const options = (values: readonly string[]) => values.map((value) => ({ value, label: labels[value] }))

/**
 * The shared shelf. Visitors never write here directly: the page goes through the
 * server actions in src/lib/actions.ts, which check the rules in src/lib/rules.ts
 * and then write with overrideAccess. Logged-in admins can fix anything in /admin.
 */
export const Discs: CollectionConfig = {
  slug: 'discs',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'platform', 'owner', 'type', 'status', 'holder', 'since'],
  },
  defaultSort: '-createdAt',
  access: {
    read: () => true,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'title', type: 'text', required: true, index: true },
    {
      type: 'row',
      fields: [
        { name: 'platform', type: 'select', required: true, options: options(PLATFORMS) },
        { name: 'type', type: 'select', required: true, options: options(TYPES) },
        { name: 'condition', type: 'select', required: true, options: options(CONDITIONS) },
      ],
    },
    { name: 'owner', type: 'text', required: true, index: true },
    { name: 'wants', label: 'Would swap for', type: 'text' },
    { name: 'note', type: 'textarea' },
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'available',
          index: true,
          options: options(STATUSES),
        },
        { name: 'holder', type: 'text', admin: { description: 'Who has it now / who got it' } },
        {
          name: 'since',
          type: 'date',
          admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'yyyy-MM-dd' } },
        },
      ],
    },
    {
      name: 'queue',
      type: 'json',
      defaultValue: [],
      admin: { description: 'Waitlist / people who want it, in order. JSON array of names.' },
    },
  ],
}
