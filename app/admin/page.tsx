"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type RequestItem = {
  id: string;
  quantity: number;
  status: string;
  employee_id: string;
  inventory: {
    item_name: string;
  };
};

export default function AdminPage() {

  const router = useRouter();

  const [requests, setRequests] =
    useState<RequestItem[]>([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    async function loadAdminData() {

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {

        router.push("/login");

        return;
      }

      const { data: profile } =
        await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

      if (profile?.role !== "admin") {

        alert("Access denied");

        router.push("/dashboard");

        return;
      }

      const { data, error } =
        await supabase
          .from("requests")
          .select(`
            id,
            quantity,
            status,
            employee_id,
            inventory (
              item_name
            )
          `)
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

    loadAdminData();

  }, [router]);

  // async function updateStatus(
  //   requestId: string,
  //   status: string
  // ) {

  //   const { error } =
  //     await supabase
  //       .from("requests")
  //       .update({ status })
  //       .eq("id", requestId);

  //   if (error) {

  //     alert(error.message);

  //   } else {

  //     alert(`Request ${status}`);

  //     location.reload();
  //   }
  // }
  async function approveRequest(
  requestId: string
) {

  const { error } =
    await supabase.rpc(
      "approve_request",
      {
        request_id: requestId,
      }
    );

  if (error) {

    console.log(error);

    alert(error.message);

  } else {

    alert("Request approved");

    location.reload();
  }
}

async function rejectRequest(
  requestId: string
) {

  const { error } =
    await supabase
      .from("requests")
      .update({
        status: "rejected",
      })
      .eq("id", requestId);

  if (error) {

    alert(error.message);

  } else {

    alert("Request rejected");

    location.reload();
  }
}

  return (
    <div className="p-10">

      <h1 className="text-3xl font-bold mb-6">
        Admin Panel
      </h1>

      {loading ? (

        <p>Loading...</p>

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

             <p className="mt-2">

  Status:

  <span
    className={`ml-2 px-3 py-1 rounded text-white text-sm
    ${
      request.status === "approved"
        ? "bg-green-500"
        : request.status === "rejected"
        ? "bg-red-500"
        : "bg-yellow-500"
    }`}
  >
    {request.status}
  </span>

</p>

              <div className="flex gap-3 mt-3">

                <button
  onClick={() =>
    approveRequest(request.id)
  }
  disabled={
    request.status !== "pending"
  }
  className="bg-green-500 text-white px-4 py-2 rounded disabled:bg-gray-400"
>
  Approve
</button>

                <button
  onClick={() =>
    rejectRequest(request.id)
  }
  disabled={
    request.status !== "pending"
  }
  className="bg-red-500 text-white px-4 py-2 rounded disabled:bg-gray-400"
>
  Reject
</button>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}