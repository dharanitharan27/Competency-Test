window.addEventListener("message", async (event) => {
  if (event.source !== window) return;
  if (event.data.type !== "NOSTR_LIKE_CLICK") return;

  try {
    console.log("🔥 Button clicked (main.js)");

    if (!window.nostr) {
      alert("❌ Nostr extension not found");
      return;
    }

    const pubkey = await window.nostr.getPublicKey();

    const tweetId = event.data.tweetId;

    const nostrEvent = {
      kind: 7,
      created_at: Math.floor(Date.now() / 1000),
      tags: [
        ["e", tweetId],
        ["p", pubkey]
      ],
      content: "+"
    };

    const signedEvent = await window.nostr.signEvent(nostrEvent);

    console.log("✅ Signed Event:", signedEvent);

    // Send to content script
    window.postMessage({
      type: "SEND_TO_RELAY",
      event: signedEvent
    }, "*");

  } catch (err) {
    console.error("❌ Error:", err);
  }
});