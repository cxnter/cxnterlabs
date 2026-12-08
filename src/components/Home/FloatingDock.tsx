import { useState } from 'react'
import {
  BookOpenIcon,
  EllipsisIcon,
  FolderKanbanIcon,
  LayoutGridIcon,
} from 'lucide-react'

import { Empty, EmptyHeader } from '#/components/ui/empty'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '#/components/ui/popover'

const items = [
  {
    label: 'Apps',
    icon: LayoutGridIcon,
    color: 'apps',
    description: 'No apps added yet.',
  },
  {
    label: 'Projects',
    icon: FolderKanbanIcon,
    color: 'projects',
    description: 'No projects added yet.',
  },
  {
    label: 'Resources',
    icon: BookOpenIcon,
    color: 'resources',
    description: 'No resources added yet.',
  },
  {
    label: 'More',
    icon: EllipsisIcon,
    color: 'more',
    description: 'Chenter Second Brain · Neural Interface v1.0',
  },
]

export function FloatingDock() {
  const [openItem, setOpenItem] = useState<string | null>(null)

  return (
    <nav className="floating-dock" aria-label="Main navigation">
      {items.map(({ label, icon: Icon, color, description }) => (
        <Popover
          key={label}
          open={openItem === label}
          onOpenChange={(open) => setOpenItem(open ? label : null)}
        >
          <PopoverTrigger className="dock-button">
            <span className="dock-icon" data-color={color}>
              <Icon aria-hidden="true" />
            </span>
            <span className="dock-label">{label}</span>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            sideOffset={16}
            className="dark max-w-[calc(100vw-2rem)] motion-reduce:animate-none"
          >
            <Empty>
              <EmptyHeader>
                <PopoverTitle>{label}</PopoverTitle>
                <PopoverDescription>{description}</PopoverDescription>
              </EmptyHeader>
            </Empty>
          </PopoverContent>
        </Popover>
      ))}
    </nav>
  )
}
