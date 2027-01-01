/**
 * Drives the real game in a headless Chrome or Edge, with a dev server and a profile of its own.
 * `inside` runs code in the board's own scope, so the game needs no test hooks.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const BROWSERS = [
  process.env.BROWSER_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];
/** A line in the board's frame loop. Code runs there, between two frames. */
const FRAME_LINE = "if (updateEdgePan(now))";

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function openGame() {
  const browserPath = BROWSERS.find((path) => path && existsSync(path));
  if (!browserPath) throw new Error("No Chrome or Edge found. Set BROWSER_PATH.");

  const server = await createServer({
    root: ROOT,
    logLevel: "error",
    server: { port: 5199, strictPort: false, hmr: false, watch: null },
  });
  await server.listen();
  const url = `http://localhost:${server.httpServer.address().port}/`;

  const profile = await mkdtemp(join(tmpdir(), "bte-browser-"));
  const chrome = spawn(
    browserPath,
    ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--window-size=1600,900", "about:blank"],
    { stdio: "ignore" },
  );

  let port = 0;
  for (let i = 0; i < 80 && !port; i += 1) {
    await sleep(125);
    port = Number((await readFile(join(profile, "DevToolsActivePort"), "utf8").catch(() => "")).split("\n")[0]);
  }
  const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const socket = new WebSocket(pages.find((page) => page.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));

  let nextId = 0;
  const waiting = new Map();
  const errors = [];
  /** Pictures that are not there. The dev server answers with its start page instead. */
  const missingArt = new Set();
  let onPaused = null;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const { resolve, reject, method } = waiting.get(message.id);
      waiting.delete(message.id);
      if (message.error) reject(new Error(`${method}: ${message.error.message}`));
      else resolve(message.result);
    } else if (message.method === "Debugger.paused") {
      onPaused?.(message.params);
    } else if (message.method === "Network.responseReceived") {
      const { url: from, mimeType, status } = message.params.response;
      if (from.includes("/art/") && (status >= 400 || mimeType === "text/html")) missingArt.add(from);
    } else if (message.method === "Runtime.exceptionThrown") {
      errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
    } else if (message.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(message.params.type)) {
      errors.push(message.params.args.map((arg) => arg.value ?? arg.description).join(" ").slice(0, 400));
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      nextId += 1;
      waiting.set(nextId, { resolve, reject, method });
      socket.send(JSON.stringify({ id: nextId, method, params }));
    });

  const fail = (details) => new Error(details.exception?.description ?? details.text);
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");

  /** Code in the page. */
  async function page(code) {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression: code, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw fail(exceptionDetails);
    return result.value;
  }

  /** Code in the scope of startBoard. The value comes back as JSON. */
  async function inside(code) {
    await send("Debugger.enable");
    const source = await (await fetch(`${url}src/board.ts`)).text();
    const lineNumber = source.split("\n").findIndex((line) => line.includes(FRAME_LINE));
    if (lineNumber < 0) throw new Error(`The board has no line with: ${FRAME_LINE}`);
    const paused = new Promise((resolve) => (onPaused = resolve));
    const { breakpointId } = await send("Debugger.setBreakpointByUrl", { urlRegex: ".*/src/board\\.ts.*", lineNumber });
    const late = sleep(8000).then(() => Promise.reject(new Error("The board draws no frames")));
    late.catch(() => {});
    try {
      const { callFrames } = await Promise.race([paused, late]);
      const { result, exceptionDetails } = await send("Debugger.evaluateOnCallFrame", {
        callFrameId: callFrames[0].callFrameId,
        expression: `JSON.stringify((() => { const value = (${code}); return value === undefined ? null : value; })())`,
        returnByValue: true,
      });
      if (exceptionDetails) throw fail(exceptionDetails);
      return JSON.parse(result.value);
    } finally {
      onPaused = null;
      await send("Debugger.removeBreakpoint", { breakpointId });
      await send("Debugger.resume").catch(() => {});
      await send("Debugger.disable");
    }
  }

  return {
    url,
    errors,
    missingArt,
    send,
    page,
    inside,
    goto: async (path = "") => {
      await send("Page.navigate", { url: url + path });
      await until(() => page(`document.readyState === "complete"`));
    },
    /** Waits until nothing is being painted any more. */
    settled: () => until(() => inside("cards.every((card) => card.painted)")),
    screenshot: async (file) => {
      const { data } = await send("Page.captureScreenshot", { format: "png" });
      await writeFile(file, Buffer.from(data, "base64"));
    },
    close: async () => {
      await send("Browser.close").catch(() => {});
      chrome.kill();
      await server.close();
      await sleep(300);
      await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
    },
  };
}

export async function until(check, ms = 15000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await check()) return;
    await sleep(100);
  }
  throw new Error(`Waited ${ms} ms in vain for: ${check}`);
}
