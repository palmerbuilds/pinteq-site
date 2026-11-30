#!/usr/bin/env node
// Export the business collections from Firestore to JSON.
// Usage:
//   FIREBASE_ACCESS_TOKEN="$(gcloud auth print-access-token)" \
//     node scripts/export-firestore.mjs backups/2026-11-30
//
// The token needs the cloud-platform scope. Nothing is printed except counts and the output path.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const token = process.env.FIREBASE_ACCESS_TOKEN;
if (!token) {
  console.error("Set FIREBASE_ACCESS_TOKEN to a Google OAuth access token with cloud-platform scope.");
  process.exit(1);
}
const project = process.env.FIREBASE_PROJECT || "pinteq-site-60a05";
const database = process.env.FIRESTORE_DATABASE || "default";
const outDir = process.argv[2] || `backups/${new Date().toISOString().slice(0, 10)}`;
const collections = ["quotes", "leads", "change_requests", "client_errors"];

function decodeValue(v) {
  if (!v || typeof v !== "object") return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("nullValue" in v) return null;
  if ("mapValue" in v) return decodeFields(v.mapValue.fields || {});
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(decodeValue);
  if ("referenceValue" in v) return v.referenceValue;
  if ("geoPointValue" in v) return v.geoPointValue;
  return null;
}
function decodeFields(fields) {
  const out = {};
  for (const [key, value] of Object.entries(fields || {})) out[key] = decodeValue(value);
  return out;
}

async function listCollection(name) {
  let pageToken = "";
  const docs = [];
  do {
    const url = new URL(`https://firestore.googleapis.com/v1/projects/${project}/databases/${database}/documents/${name}`);
    url.searchParams.set("pageSize", "300");
    if (pageToken) url.searchParams.set("pageToken", pageToken);
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error(`${name}: HTTP ${res.status} ${await res.text()}`);
    const data = await res.json();
    docs.push(...(data.documents || []));
    pageToken = data.nextPageToken || "";
  } while (pageToken);
  return docs;
}

await mkdir(outDir, { recursive: true });
const summary = {};
for (const name of collections) {
  const docs = await listCollection(name);
  const payload = {
    exportedAt: new Date().toISOString(),
    project,
    database,
    collection: name,
    count: docs.length,
    documents: docs.map((d) => ({
      id: d.name.split("/").pop(),
      createTime: d.createTime,
      updateTime: d.updateTime,
      fields: decodeFields(d.fields),
    })),
  };
  await writeFile(join(outDir, `${name}.json`), JSON.stringify(payload, null, 2));
  summary[name] = docs.length;
}
console.log(JSON.stringify({ outDir, summary }, null, 2));
