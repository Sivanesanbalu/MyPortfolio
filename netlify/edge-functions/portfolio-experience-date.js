const UPSTREAM = "https://siva-city-openworld.vercel.app/";

const patches = [
  [
    "CURRENT FOCUS",
    "RECENT EXPERIENCE",
  ],
  [
    "At Nunes Instruments, I turn complex workflows into practical products: voice AI, multilingual speech, knowledge retrieval, CRM automation and connected business tools.",
    "At Nunes Instruments, I delivered practical AI products across complex workflows: voice AI, multilingual speech, knowledge retrieval, CRM automation and connected business tools.",
  ],
  [
    "CURRENT ROLE",
    "PREVIOUS ROLE",
  ],
  [
    "AUG 2026 — PRESENT",
    "AUG 2026 — NOV 2026",
  ],
  [
    "Building AI systems that connect directly with day-to-day operations: voice agents, translation workflows, retrieval, CRM and business automation.",
    "Built and delivered AI systems that connected directly with day-to-day operations: voice agents, translation workflows, retrieval, CRM and business automation.",
  ],
];

export default async function handler(request) {
  if (request.method !== "GET" && request.method !== "HEAD") return;

  let upstream;
  try {
    upstream = await fetch(UPSTREAM, {
      method: request.method,
      headers: { accept: "text/html" },
      cache: "no-store",
    });
  } catch (error) {
    console.error("Portfolio upstream fetch failed:", error);
    return;
  }

  const contentType = upstream.headers.get("content-type") || "";
  if (!contentType.includes("text/html") || request.method === "HEAD") return upstream;

  const html = await upstream.text();
  let updated = html;
  let matches = 0;

  for (const [before, after] of patches) {
    const count = updated.split(before).length - 1;
    if (count > 0) {
      updated = updated.split(before).join(after);
      matches += count;
    }
  }

  // Only return a transformed page if all expected phrases were found.
  // Otherwise, leave the upstream response intact for easy troubleshooting.
  if (matches < patches.length) {
    console.warn("Portfolio date update incomplete; found", matches, "of", patches.length, "expected phrases.");
    return new Response(html, { status: upstream.status, statusText: upstream.statusText, headers: upstream.headers });
  }

  const headers = new Headers(upstream.headers);
  headers.delete("content-length");
  headers.delete("content-encoding");
  headers.delete("etag");
  headers.delete("last-modified");
  headers.set("content-type", "text/html; charset=utf-8");
  headers.set("cache-control", "no-store");
  headers.set("x-portfolio-experience-updated", "2026-11");

  return new Response(updated, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers,
  });
}
