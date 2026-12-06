import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHROME_PATH =
  process.env.CHROME_PATH ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const THEMES = {
  dark: {
    bg: "#091A28",
    innerBg: "#0D2234",
    border: "#22384B",
    innerBorder: "#253E54",
    text: "#F8FAFC",
    secondary: "#B8C7D6",
    muted: "#849AB0",
    accent: "#22D3EE",
    tint: "#0E2E3D",
    checkStroke: "#061824",
    dotColor: "rgba(148, 179, 204, 0.16)",
    barColor: "#1E3448",
    windowDot: "#294156",
    shadow: "0 12px 32px rgba(0, 0, 0, 0.28)",
  },
  light: {
    bg: "#F5F7FA",
    innerBg: "#FFFFFF",
    border: "#D6DDE5",
    innerBorder: "#CFD8E2",
    text: "#0D2538",
    secondary: "#33485C",
    muted: "#5A7184",
    accent: "#0891B2",
    tint: "#DFF7FA",
    checkStroke: "#FFFFFF",
    dotColor: "rgba(13, 37, 56, 0.11)",
    barColor: "#D6DEE6",
    windowDot: "#CBD5E1",
    shadow: "0 10px 28px rgba(13, 37, 56, 0.08)",
  },
};

const FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

const ICONS = {
  globe: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  linkedin: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`,
  x: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
  email: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  github: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>`,
  sparkles: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/></svg>`,
  repo: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>`,
  systems: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><line x1="6" y1="6.5" x2="6.01" y2="6.5"/><line x1="6" y1="17.5" x2="6.01" y2="17.5"/><line x1="10" y1="6.5" x2="17" y2="6.5"/><line x1="10" y1="17.5" x2="15" y2="17.5"/></svg>`,
  devops: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>`,
  fullstack: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
};

const BUTTONS = [
  { id: "website", label: "Website", icon: "globe" },
  { id: "linkedin", label: "LinkedIn", icon: "linkedin" },
  { id: "x", label: "X", icon: "x" },
  { id: "email", label: "Email", icon: "email" },
];

const HEAD_ICONS = [
  { id: "head-work", icon: "sparkles" },
  { id: "head-repos", icon: "repo" },
];

const THEME_ICONS = [
  { id: "theme-systems", icon: "systems" },
  { id: "theme-devops", icon: "devops" },
  { id: "theme-fullstack", icon: "fullstack" },
];

const REPOS = [
  {
    id: "go-concurrency-sync",
    name: "go-concurrency-sync",
    description:
      "Practical Go concurrency patterns covering goroutines, channels, and synchronization.",
    tag: "Concurrency",
    language: "Go",
    langColor: "#00ADD8",
  },
  {
    id: "go-hardware",
    name: "go-hardware",
    description:
      "A curated directory of Go libraries, tools, and tutorials for embedded and hardware projects.",
    tag: "Hardware",
    language: "Go",
    langColor: "#00ADD8",
  },
  {
    id: "here-we-go",
    name: "here-we-go",
    description:
      "Hundreds of hands-on examples and exercises for learning idiomatic Go.",
    tag: "Learning",
    language: "Go",
    langColor: "#00ADD8",
  },
  {
    id: "cli-messenger",
    name: "cli-messenger",
    description:
      "A command-line chat server and client with ngrok forwarding for owning your chats.",
    tag: "CLI",
    language: "JavaScript",
    langColor: "#F1E05A",
  },
];

function wrapHtml(body) {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    background: transparent;
    font-family: ${FONT_STACK};
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
  }
  #root { display: inline-block; }
</style>
</head>
<body><div id="root">${body}</div></body>
</html>`;
}

function renderBannerHtml(theme) {
  const checkIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${theme.checkStroke}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
  const rows = [118, 92, 108]
    .map(
      (barWidth) => `
      <div style="display:flex;align-items:center;gap:14px;">
        <div style="width:26px;height:26px;border-radius:999px;background:${theme.accent};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          ${checkIcon}
        </div>
        <div style="width:${barWidth}px;height:9px;border-radius:999px;background:${theme.barColor};"></div>
      </div>`
    )
    .join("");

  return wrapHtml(`
    <div style="
      position:relative;
      width:1280px;
      height:320px;
      border-radius:18px;
      background:${theme.bg};
      border:1.5px solid ${theme.border};
      overflow:hidden;
      display:flex;
      align-items:center;
      justify-content:space-between;
      padding:0 74px;
    ">
      <div style="
        position:absolute;
        inset:0;
        background-image:radial-gradient(${theme.dotColor} 1.5px, transparent 1.5px);
        background-size:28px 28px;
        -webkit-mask-image:linear-gradient(to right, transparent 38%, black 70%);
        mask-image:linear-gradient(to right, transparent 38%, black 70%);
        pointer-events:none;
      "></div>

      <div style="position:relative;z-index:1;display:flex;flex-direction:column;gap:14px;">
        <div style="width:62px;height:7px;border-radius:999px;background:${theme.accent};margin-bottom:6px;"></div>
        <div style="font-size:80px;font-weight:800;letter-spacing:-0.03em;line-height:1.02;color:${theme.text};">
          Dapo Michaels
        </div>
        <div style="font-size:31px;font-weight:500;letter-spacing:-0.01em;color:${theme.secondary};margin-top:2px;">
          Senior Software Engineer <span style="color:${theme.accent};font-weight:700;">·</span> DevSecOps, Go &amp; TypeScript
        </div>
        <div style="font-size:28px;font-weight:700;color:${theme.accent};margin-top:4px;">
          dapo.dev
        </div>
      </div>

      <div style="
        position:relative;
        z-index:1;
        width:236px;
        height:186px;
        border-radius:14px;
        background:${theme.innerBg};
        border:1.5px solid ${theme.innerBorder};
        box-shadow:${theme.shadow};
        padding:20px 24px;
        display:flex;
        flex-direction:column;
        justify-content:space-between;
      ">
        <div style="display:flex;gap:8px;">
          <span style="width:9px;height:9px;border-radius:999px;background:${theme.windowDot};"></span>
          <span style="width:9px;height:9px;border-radius:999px;background:${theme.windowDot};"></span>
          <span style="width:9px;height:9px;border-radius:999px;background:${theme.windowDot};"></span>
        </div>
        <div style="display:flex;flex-direction:column;gap:16px;margin-top:8px;">
          ${rows}
        </div>
      </div>
    </div>
  `);
}

function renderButtonHtml(theme, button) {
  return wrapHtml(`
    <div style="
      height:34px;
      padding:0 14px;
      border-radius:9px;
      background:${theme.bg};
      border:1.5px solid ${theme.border};
      display:inline-flex;
      align-items:center;
      gap:8px;
      white-space:nowrap;
    ">
      <span style="display:inline-flex;align-items:center;color:${theme.accent};">${ICONS[button.icon]}</span>
      <span style="font-size:14.5px;font-weight:600;color:${theme.text};letter-spacing:-0.01em;">${button.label}</span>
    </div>
  `);
}

function renderIconTileHtml(theme, iconKey, size, radius) {
  return wrapHtml(`
    <div style="
      width:${size}px;
      height:${size}px;
      border-radius:${radius}px;
      background:${theme.tint};
      color:${theme.accent};
      display:flex;
      align-items:center;
      justify-content:center;
    ">
      ${ICONS[iconKey]}
    </div>
  `);
}

function renderRepoCardHtml(theme, repo) {
  return wrapHtml(`
    <div style="
      width:420px;
      height:172px;
      border-radius:12px;
      background:${theme.bg};
      border:1.5px solid ${theme.border};
      padding:20px 24px;
      display:flex;
      flex-direction:column;
      justify-content:space-between;
    ">
      <div>
        <div style="display:flex;align-items:center;gap:8px;color:${theme.muted};font-size:14px;font-weight:500;">
          <span style="display:inline-flex;align-items:center;">${ICONS.github}</span>
          <span>dapobelieve /</span>
        </div>
        <div style="font-size:23px;font-weight:700;letter-spacing:-0.02em;color:${theme.text};margin-top:6px;">
          ${repo.name}
        </div>
        <div style="font-size:14.5px;line-height:1.42;color:${theme.secondary};margin-top:6px;">
          ${repo.description}
        </div>
      </div>

      <div style="display:flex;align-items:center;gap:14px;">
        <span style="
          padding:4px 12px;
          border-radius:999px;
          background:${theme.tint};
          color:${theme.accent};
          font-size:13px;
          font-weight:700;
        ">${repo.tag}</span>
        <span style="display:inline-flex;align-items:center;gap:6px;font-size:13.5px;color:${theme.muted};font-weight:500;">
          <span style="width:10px;height:10px;border-radius:999px;background:${repo.langColor};display:inline-block;"></span>
          ${repo.language}
        </span>
      </div>
    </div>
  `);
}

function launchChrome() {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      CHROME_PATH,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--remote-debugging-port=0",
        "about:blank",
      ],
      { stdio: ["ignore", "ignore", "pipe"] }
    );

    let buffer = "";
    const onData = (chunk) => {
      buffer += chunk.toString();
      const match = buffer.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        proc.stderr.off("data", onData);
        resolve({ proc, browserWsUrl: match[1] });
      }
    };

    proc.stderr.on("data", onData);
    proc.on("error", reject);
  });
}

async function createCdpClient(browserWsUrl) {
  const baseUrl = browserWsUrl.replace(/^ws:/, "http:").replace(/\/devtools\/browser\/.*$/, "");
  const targets = await fetch(`${baseUrl}/json/list`).then((r) => r.json());
  const pageTarget = targets.find((t) => t.type === "page");
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();

  ws.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    if (!msg.id || !pending.has(msg.id)) return;
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(msg.error.message));
    else resolve(msg.result);
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDefaultBackgroundColorOverride", {
    color: { r: 0, g: 0, b: 0, a: 0 },
  });
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1400,
    height: 600,
    deviceScaleFactor: 2,
    mobile: false,
  });

  return { send, close: () => ws.close() };
}

async function renderToPng(cdp, html, outputPath) {
  const { frameTree } = await cdp.send("Page.getFrameTree");
  await cdp.send("Page.setDocumentContent", {
    frameId: frameTree.frame.id,
    html,
  });

  const rectResult = await cdp.send("Runtime.evaluate", {
    expression: `(() => {
      const r = document.getElementById("root").getBoundingClientRect();
      return { x: r.x, y: r.y, width: Math.ceil(r.width), height: Math.ceil(r.height) };
    })()`,
    returnByValue: true,
  });

  const rect = rectResult.result.value;
  const { data } = await cdp.send("Page.captureScreenshot", {
    format: "png",
    clip: { ...rect, scale: 1 },
  });

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, Buffer.from(data, "base64"));
}

function buildJobs() {
  const jobs = [];
  for (const [mode, theme] of Object.entries(THEMES)) {
    jobs.push({
      html: renderBannerHtml(theme),
      out: path.join(ROOT_DIR, "assets", `banner-${mode}.png`),
    });
    for (const button of BUTTONS) {
      jobs.push({
        html: renderButtonHtml(theme, button),
        out: path.join(ROOT_DIR, "assets", "buttons", `${button.id}-${mode}.png`),
      });
    }
    for (const item of HEAD_ICONS) {
      jobs.push({
        html: renderIconTileHtml(theme, item.icon, 28, 7),
        out: path.join(ROOT_DIR, "assets", "icons", `${item.id}-${mode}.png`),
      });
    }
    for (const item of THEME_ICONS) {
      jobs.push({
        html: renderIconTileHtml(theme, item.icon, 56, 14),
        out: path.join(ROOT_DIR, "assets", "icons", `${item.id}-${mode}.png`),
      });
    }
    for (const repo of REPOS) {
      jobs.push({
        html: renderRepoCardHtml(theme, repo),
        out: path.join(ROOT_DIR, "assets", "repos", `${repo.id}-${mode}.png`),
      });
    }
  }
  return jobs;
}

async function main() {
  const { proc, browserWsUrl } = await launchChrome();
  try {
    const cdp = await createCdpClient(browserWsUrl);
    const jobs = buildJobs();
    for (const job of jobs) {
      await renderToPng(cdp, job.html, job.out);
    }
    cdp.close();
    console.log(`Generated ${jobs.length} assets.`);
  } finally {
    proc.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
