import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback/empty-state";
import { Compass } from "lucide-react";

export default function NotFound() {
  const notFoundActions = (
    <div className="flex gap-3">
      <Link href="/">
        <Button variant="secondary" size="sm">
          Return to home
        </Button>
      </Link>
      <Link href="/academy">
        <Button variant="primary" size="sm">
          Browse catalogue
        </Button>
      </Link>
    </div>
  );

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl items-center justify-center px-4 py-16">
      <EmptyState
        title="Page not found"
        description="The course, cohort, or resource you requested could not be located or has moved."
        icon={<Compass className="h-6 w-6" aria-hidden="true" />}
        action={notFoundActions}
      />
    </div>
  );
}
