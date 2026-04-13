const WebSocket = require("ws");
const { nip19 } = require("nostr-tools");

function isRelevant(text) {
  return /bitcoin|btc|nostr|lightning|satoshi/i.test(text);
}

const RELAYS = [
  "wss://relay.damus.io",
  "wss://nos.lol",
  "wss://relay.snort.social"
];

let results = [];
let seen = new Set();
let connected = false;

// ⏱️ timeout safety
setTimeout(() => {
  console.log("\n⏳ Timeout reached. Final results:\n");
  console.table(results.slice(0, 10));
  process.exit();
}, 10000);

RELAYS.forEach((url) => {
  const relay = new WebSocket(url);

  relay.on("open", () => {
    connected = true;
    console.log("✅ Connected:", url);

    relay.send(JSON.stringify([
      "REQ",
      "sub1",
      {
        kinds: [0],
        limit: 200
      }
    ]));
  });

  relay.on("message", (data) => {
    try {
      const msg = JSON.parse(data.toString());

      if (msg[0] !== "EVENT") return;

      const event = msg[2];

      if (!event?.content || !event?.pubkey) return;

      let content;
      try {
        content = JSON.parse(event.content);
      } catch {
        return;
      }

      const bio = content.about || "";
      if (!bio) return;

      // filter relevant users
      if (!isRelevant(bio)) return;

      if (seen.has(event.pubkey)) return;
      seen.add(event.pubkey);

      const npub = nip19.npubEncode(event.pubkey);

      results.push({
        pubkey: event.pubkey,
        bio: bio.slice(0, 120),
        npub: npub
      });

      if (results.length >= 10) {
        console.log("\n🎉 Found 10 REAL users:\n");
        console.table(results);
        process.exit();
      }

    } catch (err) {
      // silent fail for malformed events
    }
  });

  relay.on("error", () => {
    console.warn("❌ Relay failed:", url);
  });
});
