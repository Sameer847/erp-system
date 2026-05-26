"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {

  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {

    const { error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (error) {
      alert(error.message);
    } else {

      alert("Login successful");

      router.push("/dashboard");
    }
  };

  return (
    <div className="p-10">

      <h1 className="text-3xl font-bold mb-5">
        Login
      </h1>

      <input
        type="email"
        placeholder="Email"
        className="border p-2 block mb-3"
        onChange={(e) =>
          setEmail(e.target.value)
        }
      />

      <input
        type="password"
        placeholder="Password"
        className="border p-2 block mb-3"
        onChange={(e) =>
          setPassword(e.target.value)
        }
      />

      <button
        onClick={handleLogin}
        className="bg-green-500 text-white px-4 py-2 rounded"
      >
        Login
      </button>

      <p className="mt-4">

  Don&apos;t have an account?

  <button
    onClick={() =>
      router.push("/signup")
    }
    className="text-blue-500 ml-2 underline"
  >
    Sign Up
  </button>

</p>

    </div>
  );
}