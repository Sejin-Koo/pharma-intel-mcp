// fda_label의 drug 인자 — 네트워크 없이 fetch 흉내로 검색식을 확인한다. 실행: node test-label.mjs
let last = "";
globalThis.fetch = async (u) => { last = decodeURIComponent(String(u)).replace(/\+/g, " "); return new Response(JSON.stringify({ meta: { last_updated: "2026-12-18", results: { total: 1 } }, results: [{ set_id: "x", effective_time: "20250617", version: "1", openfda: { brand_name: ["Warfarin Sodium"] }, indications_and_usage: ["ok"] }] }), { status: 200, headers: { "content-type": "application/json" } }); };
const { Client } = await import("@modelcontextprotocol/sdk/client/index.js");
const { InMemoryTransport } = await import("@modelcontextprotocol/sdk/inMemory.js");
const { buildServer } = await import("./lib/server.js");
const server = buildServer(), client = new Client({ name: "t", version: "0" });
const [ct, st] = InMemoryTransport.createLinkedPair(); await server.connect(st); await client.connect(ct);
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
let r = await client.callTool({ name: "fda_label", arguments: { drug: "warfarin" } });
ok(!r.isError && /generic_name/.test(last) && /substance_name/.test(last) && /brand_name/.test(last) && / OR /.test(last), "drug → 성분·물질·브랜드 OR 검색: " + last.slice(0, 220));
r = await client.callTool({ name: "fda_label", arguments: { generic: "lecanemab" } });
ok(!r.isError && !/brand_name/.test(last), "generic은 전과 같음");
r = await client.callTool({ name: "fda_label", arguments: {} });
ok(r.isError && /drug·brand·generic·set_id/.test(r.content[0].text), "아무 조건도 없으면 안내");
console.log(fails ? "FAILED " + fails : "ALL PASS"); process.exit(fails ? 1 : 0);
