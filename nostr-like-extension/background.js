chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.type !== "SEND_TO_RELAY") return;

  console.log("🚀 Received in background:", msg.event);

  const relays = [
    "wss://relay.damus.io",
    "wss://nos.lol",
    "wss://nostr.wine"
  ];

  let sent = false;

  relays.forEach((url) => {
    try {
      console.log("🔌 Connecting to:", url);

      const socket = new WebSocket(url);

      socket.onopen = () => {
        if (sent) {
          socket.close();
          return;
        }

        console.log("✅ Connected:", url);

        socket.send(JSON.stringify(["EVENT", msg.event]));
        console.log("📤 Sent event to:", url);

        sent = true;

        if (sender && sender.tab) {
          chrome.tabs.sendMessage(sender.tab.id, { type: "LIKE_SUCCESS" });
        }

        // Close socket after sending
        setTimeout(() => socket.close(), 1000);
      };

      socket.onmessage = (e) => {
        console.log("📩 Response:", e.data);
      };

      socket.onerror = () => {
        console.log("❌ Failed:", url);
        socket.close();
      };

    } catch (err) {
      console.error("Error:", url, err);
    }
  });
});