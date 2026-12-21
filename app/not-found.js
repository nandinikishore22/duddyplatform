import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="text-ink mt-2 text-3xl font-bold tracking-tight">We couldn&apos;t find that page</h1>
      <p className="text-muted mt-2 max-w-md text-[15px]">
        The app or developer may have been made private again, or the link is out of date.
      </p>
      <Link href="/apps" className="btn btn-primary mt-6">
        Browse apps
      </Link>
    </div>
  );
}
