"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type RequestItem = {
  id: string;
  quantity: number;
  status: string;
  created_at: string;
  inventory: {
    item_name: string;
  };
};

export default function RequestsPage() {

  const router = useRouter();

  const [requests, setRequests] =
    useState<RequestItem[]>([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    async function loadRequests() {

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {

        router.push("/login");

        return;
      }

      const { data, error } =
        await supabase
          .from("requests")
          .select(`
            id,
            quantity,
            status,
            created_at,
            inventory (
              item_name
            )
          `)
          .eq("employee_id", user.id)
          .order("created_at", {
            ascending: false,
          });

      if (error) {

        console.log(error);

      } else if (data) {

        setRequests(
          data as unknown as RequestItem[]
        );
      }

      setLoading(false);
    }

    loadRequests();

  }, [router]);

  return (
    <div className="p-10">

      <div className="flex justify-between mb-6">

        <h1 className="text-3xl font-bold">
          My Requests
        </h1>

        <button
          onClick={() =>
            router.push("/dashboard")
          }
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Dashboard
        </button>

      </div>

      {loading ? (

        <p>Loading...</p>

      ) : requests.length === 0 ? (

        <p>No requests found</p>

      ) : (

        <div className="grid gap-4">

          {requests.map((request) => (

            <div
              key={request.id}
              className="border p-4 rounded"
            >

              <h2 className="text-xl font-bold">
                {
                  request.inventory
                    ?.item_name
                }
              </h2>

              <p>
                Quantity:
                {" "}
                {request.quantity}
              </p>

              <p>
                Status:
                {" "}
                {request.status}
              </p>

              <p>
                Requested At:
                {" "}
                {new Date(
                  request.created_at
                ).toLocaleString()}
              </p>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}