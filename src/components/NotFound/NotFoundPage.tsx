import { Link, useRouter } from '@tanstack/react-router'
import { ArrowLeftIcon, FileQuestionIcon, HouseIcon } from 'lucide-react'
import { Button } from '../ui/button'

export function NotFoundPage() {
  const router = useRouter()

  return (
    <main className="flex min-h-[60vh] flex-1 flex-col items-center justify-center p-6">
      <div className="flex max-w-md flex-col items-center gap-6 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-muted">
          <FileQuestionIcon
            className="size-8 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold text-muted-foreground">
            ERROR 404
          </p>

          <h1 className="text-3xl font-bold tracking-tight">Page not found</h1>

          <p className="text-sm text-muted-foreground">
            Sorry, the page you are looking for doesn't exist or has been moved.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            variant="outline"
            onClick={() => {
              if (router.history.canGoBack()) {
                router.history.back()
              } else {
                void router.navigate({ to: '/' })
              }
            }}
          >
            <ArrowLeftIcon aria-hidden="true" />
            Go back
          </Button>

          <Link to="/">
            <Button>
              <HouseIcon aria-hidden="true" />
              Back to home
            </Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
