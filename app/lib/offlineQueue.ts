export function saveOffline(record: any) {
  const existing = JSON.parse(localStorage.getItem("queue") || "[]");
  existing.push(record);
  localStorage.setItem("queue", JSON.stringify(existing));
}

export async function syncQueue() {
  const queue = JSON.parse(localStorage.getItem("queue") || "[]");

  if (queue.length === 0) return;

  const remaining = [];

  for (const record of queue) {
    try {
      const res = await fetch("http://localhost:8000/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });

      if (!res.ok) throw new Error("Failed");
    } catch (err) {
      // keep failed ones
      remaining.push(record);
    }
  }

  localStorage.setItem("queue", JSON.stringify(remaining));
}