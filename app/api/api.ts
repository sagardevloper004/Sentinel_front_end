export async function fetchClients(
  risk?: string,
  sortBy?: string,
  sortOrder?: string
) {
  const params = new URLSearchParams();
  if (risk) params.set("risk", risk);
  if (sortBy) params.set("sort_by", sortBy);
  if (sortOrder) params.set("sort_order", sortOrder);

  const qs = params.toString();
  const url = `http://localhost:8000/api/clients${qs ? `?${qs}` : ""}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error("Failed to fetch clients");
  }

  return res.json();
}