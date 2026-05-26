"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";

type InventoryItem = {
  id: string;
  item_name: string;
  category: string;
  total_stock: number;
  available_stock: number;
};

export default function DashboardPage() {
  const router = useRouter();

  const [userEmail, setUserEmail] = useState("");

  const [inventory, setInventory] = useState<InventoryItem[]>([]);

  // const [quantity, setQuantity] = useState<number>(1);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const [loading, setLoading] = useState(false);

  const [file, setFile] = useState<File | null>(null);

  async function fetchInventory() {
    const { data, error } = await supabase.from("inventory").select("*");

    if (error) {
      console.log(error);
      return;
    }

    if (data) {
      setInventory(data);
    }
  }

  // async function checkUser() {
  //   const {
  //     data: { user }
  //   } = await supabase.auth.getUser();

  //   if (!user) {
  //     router.push("/login");
  //   } else {
  //     setUserEmail(user.email || "");

  //     fetchInventory();
  //   }
  // }

  // useEffect(() => {
  //   checkUser();
  // }, []);

  useEffect(() => {
    async function loadUser() {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
      } else {
        setUserEmail(user.email || "");

        await fetchInventory();
      }
    }

    loadUser();
  }, [router]);

  async function handleRequest(itemId: string) {
    setLoading(true);

    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);

      alert("User not found");

      return;
    }
    let uploadedFilePath = "";

    if (file) {
      const fileName = `${new Date().getTime()}-${file.name}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("request-receipts")
        .upload(`receipts/${fileName}`, file);

      if (uploadError) {
        console.log(uploadError);

        alert(uploadError.message);

        setLoading(false);

        return;
      }

      uploadedFilePath = uploadData.path;
    }

    const { error } = await supabase.from("requests").insert([
      {
        employee_id: user.id,
        item_id: itemId,
        // quantity: quantity
        quantity: quantities[itemId] || 1,
        attachment_path: uploadedFilePath
      }
    ]);

    setLoading(false);

    if (error) {
      console.log(error);

      alert(error.message);
    } else {
      alert("Request submitted");
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();

    router.push("/login");
  }

  return (
     <>
    <Navbar />
    <div className="p-10">
      <div className="flex justify-between mb-5">
        <h1 className="text-3xl font-bold">Dashboard</h1>

        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          Logout
        </button>

        <button
          onClick={() => router.push("/requests")}
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          My Requests
        </button>
      </div>

      <p className="mb-5">Logged in user: {userEmail}</p>

      <h2 className="text-2xl font-bold mb-4">Inventory</h2>

      <div className="grid gap-4">
        {inventory.map((item) => (
          <div key={item.id} className="border p-4 rounded">
            <h3 className="font-bold text-xl">{item.item_name}</h3>

            <p>Category: {item.category}</p>

            <p>Total Stock: {item.total_stock}</p>

            <p>Available Stock: {item.available_stock}</p>

            <div className="mt-3">
              <input
                type="number"
                min={1}
                value={quantities[item.id] || 1}
                onChange={(e) =>
                  setQuantities({
                    ...quantities,
                    [item.id]: Number(e.target.value)
                  })
                }
                className="border p-2 mr-3 w-24"
              />
              <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="mt-3 block"
              />

              <button
                onClick={() => handleRequest(item.id)}
                disabled={loading}
                className="bg-blue-500 text-white px-4 py-2 rounded"
              >
                {loading ? "Submitting..." : "Request Item"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
    </>
  );
}
