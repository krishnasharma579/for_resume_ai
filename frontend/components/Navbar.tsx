import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        
        <Link href="/" className="text-xl font-bold text-gray-900">
          Foresume
        </Link>

        <div className="flex items-center gap-6 text-sm text-gray-600">
          <Link href="/" className="hover:text-black">
            Home
          </Link>

          <Link href="/dashboard" className="hover:text-black">
            Dashboard
          </Link>

          <Link
            href="/login"
            className="rounded-lg bg-black px-4 py-2 text-white hover:bg-gray-800"
          >
            Login
          </Link>
        </div>

      </div>
    </nav>
  );
}