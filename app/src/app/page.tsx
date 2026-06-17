import { EntityTabs } from '@/components/functional/entity/EntityTabs'

export default function HomePage() {
  return (
    <div className="flex-1  items-center p-6">
      <div className="container mx-auto w-full max-w-7xl">
        <EntityTabs/>
      </div>
    </div>
  )
}
