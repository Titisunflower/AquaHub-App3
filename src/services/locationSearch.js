// src/services/locationSearch.js
//
// Free place search (no API key, no account, no billing) via OpenStreetMap's
// Nominatim API — lets a customer search for and pick ANY location, not just
// where their phone currently is (e.g. reporting an issue they saw elsewhere).
const SEARCH_URL = "https://nominatim.openstreetmap.org/search";

export async function searchPlaces(query) {
  if (!query || query.trim().length < 3) return [];

  const params = new URLSearchParams({
    q: query,
    format: "json",
    addressdetails: "1",
    limit: "5",
    countrycodes: "rw",
  });

  const response = await fetch(`${SEARCH_URL}?${params.toString()}`, {
    headers: {
      Accept: "application/json",
      // Identifies the app per Nominatim's usage policy — not a secret key.
      "User-Agent": "AquaHub-WASAC-App",
    },
  });

  if (!response.ok) return [];
  const results = await response.json();
  return results.map((r) => ({ id: r.place_id, label: r.display_name }));
}
