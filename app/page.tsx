"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function HomePage() {

  const router = useRouter();

  useEffect(() => {

    async function checkAuth() {

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {

        router.push("/dashboard");

      } else {

        router.push("/login");
      }
    }

    checkAuth();

  }, [router]);

  return (

    <div className="h-screen flex items-center justify-center">

      <p className="text-xl">
        Loading...
      </p>

    </div>
  );
}