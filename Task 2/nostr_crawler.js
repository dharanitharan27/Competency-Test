const WebSocket = require("ws");
const { nip19 } = require("nostr-tools");

const TARGET_MAPPED = 10;
const TIMEOUT_MS = 20000;
const FETCH_LIMIT = 500;

const RELAYS = [
  "wss://nos.lol",
  "wss://relay.nostr.band",
  "wss://relay.primal.net"
];

const BOT_PATTERNS =
  /\bbot\b|airport|status|automation|automated|rss feed|rpc server|ai-powered/i;

function isRelevant(bio, name) {
  return /bitcoin|btc|lightning|satoshi|₿|nostr|hodl|sats|pleb/i.test(
    bio + " " + name
  );
}

function isValidXHandle(handle) {
  if (!handle) return false;

  if (!/^[A-Za-z0-9_]{3,15}$/.test(handle)) return false;

  const blacklist = new Set([
    "www", "home", "about", "login", "signup",
    "i", "me", "go", "hi", "btc", "x"
  ]);

  return !blacklist.has(handle.toLowerCase());
}

function extractXFromTags(tags) {
  if (!Array.isArray(tags)) return null;

  for (const tag of tags) {
    if (tag[0] === "i" && typeof tag[1] === "string") {
      const match = tag[1].match(/^(?:twitter|x):([A-Za-z0-9_]{3,15})$/i);
      if (match && isValidXHandle(match[1])) {
        return match[1];
      }
    }
  }

  return null;
}

function extractHandleFromUrl(text) {
  if (!text) return null;

  const match = text.match(
    /https?:\/\/(?:www\.)?(?:twitter|x)\.com\/([A-Za-z0-9_]{3,15})(?:\/|$|\?)/i
  );

  if (match && isValidXHandle(match[1])) {
    return match[1];
  }

  return null;
}

function extractXFromContent(content) {
  // 1. Direct profile fields
  for (const field of ["twitter", "x", "com.twitter", "twitter_id"]) {
    const val = content[field];
    if (typeof val === "string") {
      const cleaned = val
        .replace(/https?:\/\/(www\.)?(twitter|x)\.com\//i, "")
        .replace(/^@/, "")
        .trim();

      if (isValidXHandle(cleaned)) return cleaned;
    }
  }

  // 2. Website
  const fromWebsite = extractHandleFromUrl(content.website || "");
  if (fromWebsite) return fromWebsite;

  // 3. Bio
  const fromBio = extractHandleFromUrl(content.about || "");
  if (fromBio) return fromBio;

  return null;
}

function extractXHandle(event, content) {
  return (
    extractXFromTags(event.tags) ||
    extractXFromContent(content) ||
    null
  );
}

let results = [];
let seen = new Set();
let done = false;

function printResults(reason) {
  if (done) return;
  done = true;

  console.log(`\n${reason}\n`);

  const mapped = results.filter((r) => r.xHandle);

  mapped.slice(0, TARGET_MAPPED).forEach((r, i) => {
    console.log(`─── #${i + 1} ─────────────────────────`);
    console.log(`name     : ${r.name}`);
    console.log(`npub     : ${r.npub}`);
    console.log(`X handle : @${r.xHandle}`);
    console.log(`X link   : https://x.com/${r.xHandle}`);
    console.log(`bio      : ${r.bio}`);
    console.log(`source   : ${r.xSource}`);
  });

  console.log(
    `\n📊 Scanned: ${seen.size} | Relevant: ${results.length} | X mapped: ${mapped.length}\n`
  );

  process.exit(0);
}

setTimeout(() => {
  printResults("⏳ Timeout reached — showing results:");
}, TIMEOUT_MS);

RELAYS.forEach((url) => {
  const relay = new WebSocket(url);

  relay.on("open", () => {
    console.log("✅ Connected:", url);

    relay.send(
      JSON.stringify([
        "REQ",
        "sub_xmap",
        {
          kinds: [0],
          limit: FETCH_LIMIT
        }
      ])
    );
  });

  relay.on("message", (raw) => {
    if (done) return;

    try {
      const msg = JSON.parse(raw.toString());
      if (msg[0] !== "EVENT") return;

      const event = msg[2];
      if (!event?.content || !event?.pubkey) return;
      if (seen.has(event.pubkey)) return;

      seen.add(event.pubkey);

      let content;
      try {
        content = JSON.parse(event.content);
      } catch {
        return;
      }

      const bio = content.about || "";
      const name = content.name || content.display_name || "";

      if (BOT_PATTERNS.test(bio) || BOT_PATTERNS.test(name)) return;

      if (!isRelevant(bio, name)) return;

      // Extract X mapping
      const xHandle = extractXHandle(event, content);

      let xSource = null;
      if (xHandle) {
        if (extractXFromTags(event.tags)) xSource = "NIP-39 tag";
        else if (content.twitter || content.x) xSource = "profile field";
        else if ((content.website || "").includes("twitter") || (content.website || "").includes("x.com"))
          xSource = "website";
        else xSource = "bio";
      }

      results.push({
        name,
        npub: nip19.npubEncode(event.pubkey),
        xHandle,
        xSource,
        bio: bio.slice(0, 100)
      });

      const mappedCount = results.filter((r) => r.xHandle).length;

      process.stdout.write(
        `\r🔍 Scanned: ${seen.size} | Relevant: ${results.length} | X mapped: ${mappedCount}`
      );

      if (mappedCount >= TARGET_MAPPED) {
        printResults("🎉 Found 10 X ↔ Nostr mappings!");
      }
    } catch {}
  });

  relay.on("error", () => {
    console.warn("\n❌ Relay error:", url);
  });

  relay.on("close", () => {
    console.log("\n🔌 Disconnected:", url);
  });
});
