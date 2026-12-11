"use client";
import { useEffect, useState } from "react";
import type { Review, User } from "@/lib/users";
import { api, Header, Timeline, Trend } from "../components";

export default function Employee() {
  const [data, setData] = useState<{ user: User; reviews: Review[] } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/reviews")
      .then((d) => (d.user.role === "employee" ? setData(d) : (location.href = "/")))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <Header title={data ? `${data.user.name}'s check-ins` : "My check-ins"} />
      {error && <p>{error}</p>}
      {data && (
        <>
          {data.reviews.length > 0 && <Trend />}
          <Timeline reviews={data.reviews} />
        </>
      )}
    </>
  );
}
