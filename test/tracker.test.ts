// The visit counter's script is served from this origin (public/js/risulta.js), a copy of the tracker at stats.brnr.dev with the
// collector address written out. These tests pin the copy and check that it still reports a pageview to that collector.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, test } from "bun:test";

const file = new URL("../site/public/js/risulta.js", import.meta.url);
const COLLECTOR = "https://stats.brnr.dev/api/event/82f052fad621762871090faa6472f30c";

test("the copy is the reviewed one: a change to it has to change this hash on purpose", () => {
  expect(createHash("sha256").update(readFileSync(file)).digest("hex")).toBe(
    "53ae9cbd0ec42c50526140742b271a149a343cd108ef1446f009b96980fec8ed",
  );
});

test("it does not read its own address, and names no other host than the collector", () => {
  const js = readFileSync(file, "utf8");
  expect(js).not.toContain("currentScript");
  const hosts = [...js.matchAll(/https?:\/\/[a-z0-9.-]+/g)].map((m) => m[0]);
  expect(new Set(hosts)).toEqual(new Set(["https://stats.brnr.dev"]));
});

test("run in a page, it POSTs one pageview to the collector and sets window.risulta.track", () => {
  const calls: { url: string; init: { method: string; body: string } }[] = [];
  const sandbox: Record<string, unknown> = {
    history: { pushState() {}, replaceState() {} },
    location: { pathname: "/ikada/components/button", search: "", hostname: "sproutboat.com" },
    document: { referrer: "" },
    addEventListener() {},
    fetch: (url: string, init: { method: string; body: string }) => {
      calls.push({ url, init });
      return Promise.resolve();
    },
  };
  sandbox.window = sandbox;
  runInNewContext(readFileSync(file, "utf8"), sandbox);
  expect(calls).toHaveLength(1);
  expect(calls[0]!.url).toBe(COLLECTOR);
  expect(calls[0]!.init.method).toBe("POST");
  expect(JSON.parse(calls[0]!.init.body)).toEqual({
    name: "pageview",
    path: "/ikada/components/button",
    referrer: "",
    domain: "sproutboat.com",
  });
  expect(typeof (sandbox.risulta as { track: unknown }).track).toBe("function");
});
