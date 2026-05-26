"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Navbar() {

  const router = useRouter();

  async function handleLogout() {

    await supabase.auth.signOut();

    router.push("/login");
  }

  return (
    <nav className="bg-black text-white p-4 flex justify-between">

      <div className="flex gap-4">

        <Link href="/dashboard">
          Dashboard
        </Link>

        <Link href="/requests">
          My Requests
        </Link>

        <Link href="/admin">
          Admin
        </Link>

      </div>

      <button
        onClick={handleLogout}
        className="bg-red-500 px-3 py-1 rounded"
      >
        Logout
      </button>

    </nav>
  );
}