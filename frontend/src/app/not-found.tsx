import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <h1 className="text-8xl font-bold bg-gradient-to-r from-primary-light via-accent to-neon-cyan bg-clip-text text-transparent mb-4">
        404
      </h1>
      <h2 className="text-2xl font-semibold mb-2">Page not found</h2>
      <p className="text-white/40 mb-8 max-w-md">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link href="/" className="btn-primary">
        Go Home
      </Link>
    </div>
  );
}
