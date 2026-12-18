import { Library } from '@/components/Library'
import { listDiscs } from '@/lib/actions'
import type { Disc } from '@/lib/rules'

// live data on every request (and no DB needed at build time)
export const dynamic = 'force-dynamic'

export default async function Home() {
  let discs: Disc[] = []
  try {
    discs = await listDiscs()
  } catch (err) {
    console.error('[home] could not load discs:', err instanceof Error ? err.message : err)
  }
  return <Library initial={discs} />
}
