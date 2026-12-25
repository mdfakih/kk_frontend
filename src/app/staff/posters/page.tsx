import { PosterDesk } from '@/components/staff/posters/PosterDesk'
import { getDirectory } from '@/lib/api/directory'

export default async function StaffPostersPage() {
  const { specialities } = await getDirectory()
  return <PosterDesk specialities={specialities} />
}
