import Link from "next/link";
export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-4 py-16 text-center">
      <p className="academy-eyebrow">Page not found</p>
      <h1 className="font-display mt-4 text-3xl font-bold">
        Let’s get you back on track
      </h1>
      <p className="mt-4 text-sm text-text-secondary">
        This link may have changed, or the page no longer exists.
      </p>
      <Link href="/" className="academy-button mt-6">
        Back to Academy
      </Link>
    </section>
  );
}
