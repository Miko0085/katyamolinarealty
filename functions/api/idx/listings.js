// Cloudflare Pages Function: same-origin, token-safe Bridge IDX listings proxy.
// Disabled by default. Review MLS display/attribution requirements before enabling public results.
const BRIDGE_BASE = "https://api.bridgedataoutput.com/api/v2/OData/miamire/Property";
const allowedModes = { buy: "Residential", rent: "Residential Lease" };
const send = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
});
const numberOrZero = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const safeUrl = value => {
  try { const u = new URL(value); return u.protocol === "https:" ? u.href : null; }
  catch { return null; }
};
function publicListing(p, mode) {
  if (p.StandardStatus !== "Active" || p.IDXParticipationYN !== true || p.InternetEntireListingDisplayYN !== true) return null;
  if (p.PropertyType !== allowedModes[mode]) return null;
  const image = (Array.isArray(p.Media) ? p.Media : []).find(m => m.MediaCategory === "Photo" && safeUrl(m.MediaURL));
  return {
    id: String(p.ListingKey || ""),
    listingId: String(p.ListingId || ""),
    title: [p.StreetNumber, p.StreetName, p.UnitNumber ? "#" + p.UnitNumber : ""].filter(Boolean).join(" ") || String(p.BuildingName || "Property"),
    city: String(p.City || ""),
    area: String(p.MIAMIRE_Neighborhoods || p.City || ""),
    price: numberOrZero(p.ListPrice),
    beds: numberOrZero(p.BedroomsTotal),
    baths: numberOrZero(p.BathroomsTotalDecimal ?? p.BathroomsTotalInteger),
    sqft: numberOrZero(p.LivingArea),
    type: String(p.PropertySubType || p.PropertyType || ""),
    status: "Active",
    mode,
    img: image ? safeUrl(image.MediaURL) : null,
    broker: String(p.ListOfficeName || ""),
    updated: String(p.ModificationTimestamp || ""),
    waterfront: p.WaterfrontYN === true,
    pool: p.PoolPrivateYN === true || (Array.isArray(p.PoolFeatures) && p.PoolFeatures.length > 0),
    pets: p.MIAMIRE_PetsAllowedYN === true,
    furnished: String(p.Furnished || "").toLowerCase().includes("furnished") && String(p.Furnished || "").toLowerCase() !== "unfurnished",
    parking: numberOrZero(p.ParkingTotal ?? p.GarageSpaces),
    year: numberOrZero(p.YearBuilt),
    days: numberOrZero(p.DaysOnMarket),
    lot: numberOrZero(p.LotSizeSquareFeet),
    level: numberOrZero(p.EntryLevel),
    hoa: numberOrZero(p.AssociationFee),
    lat: Number.isFinite(Number(p.Latitude)) ? Number(p.Latitude) : null,
    lng: Number.isFinite(Number(p.Longitude)) ? Number(p.Longitude) : null
  };
}
export async function onRequestGet({ request, env }) {
  if (env.IDX_PUBLIC_ENABLED !== "true") return send({ error: "Live IDX is not enabled for public display." }, 503);
  if (!env.BRIDGE_SERVER_TOKEN) return send({ error: "Server integration is not configured." }, 503);
  const u = new URL(request.url);
  const mode = u.searchParams.get("mode");
  if (!Object.hasOwn(allowedModes, mode)) return send({ error: "Invalid mode." }, 400);
  const upstream = new URL(BRIDGE_BASE);
  upstream.searchParams.set("$top", "12");
  upstream.searchParams.set("$filter",
    "StandardStatus eq 'Active' and IDXParticipationYN eq true and InternetEntireListingDisplayYN eq true and PropertyType eq '" + allowedModes[mode] + "'");
  upstream.searchParams.set("$orderby", "ModificationTimestamp desc");
  try {
    const res = await fetch(upstream, {
      headers: { Authorization: "Bearer " + env.BRIDGE_SERVER_TOKEN, Accept: "application/json" },
      signal: AbortSignal.timeout(12000)
    });
    if (!res.ok) return send({ error: "IDX provider unavailable.", upstreamStatus: res.status }, 502);
    const data = await res.json();
    const listings = (Array.isArray(data.value) ? data.value : []).map(p => publicListing(p, mode)).filter(p => p && p.id);
    return send({ source: "Miami REALTORS IDX via Bridge", mode, listings, limited: true });
  } catch {
    return send({ error: "IDX request failed." }, 502);
  }
}
