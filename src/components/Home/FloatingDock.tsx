import { useState } from 'react'
import {
  BookOpenIcon,
  EllipsisIcon,
  FolderKanbanIcon,
  LayoutGridIcon,
  MessageCircleMoreIcon,
} from 'lucide-react'

import { Empty, EmptyContent, EmptyHeader } from '#/components/ui/empty'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '#/components/ui/popover'
import { Link } from '@tanstack/react-router'

const menu = [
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
    items: [
      {
        label: 'Chat',
        icon: MessageCircleMoreIcon,
        url: '/chat',
      },
    ],
  },
]

export function FloatingDock() {
  const [openItem, setOpenItem] = useState<string | null>(null)

  return (
    <nav className="floating-dock" aria-label="Main navigation">
      {menu.map(({ label, icon: Icon, color, description, items }) => (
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
              <EmptyContent>
                <div className="flex items-center">
                  {items?.map((item) => {
                    return (
                      <Link to={item.url} key={item.label}>
                        <span className="flex flex-col gap-y-1 items-center justify-center w-10 h-10 rounded-xl bg-linear-120 from-lime-400 to-blue-400">
                          <item.icon />
                        </span>
                        <span className="text-xs">{item.label}</span>
                      </Link>
                    )
                  })}
                </div>
              </EmptyContent>
            </Empty>
          </PopoverContent>
        </Popover>
      ))}
    </nav>
  )
}
