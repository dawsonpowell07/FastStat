import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SPLITS } from '@/lib/constants'

interface Props {
  value: string
  onChange: (split: string) => void
}

export function StatSplitTabs({ value, onChange }: Props) {
  return (
    <Tabs value={value} onValueChange={onChange}>
      <TabsList>
        {SPLITS.map((s) => (
          <TabsTrigger key={s.value} value={s.value}>
            {s.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
