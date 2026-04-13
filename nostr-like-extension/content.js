// Inject main.js into page (for window.nostr)
const script = document.createElement("script");
script.src = chrome.runtime.getURL("main.js");
script.onload = () => script.remove();
(document.head || document.documentElement).appendChild(script);

// Receive signed event from page
window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  if (event.data.type === "SEND_TO_RELAY") {
    console.log("📨 Forwarding to background:", event.data.event);

    chrome.runtime.sendMessage({
      type: "SEND_TO_RELAY",
      event: event.data.event
    });
  }
});

// Inject button
function addNostrLikeButton() {
  const actionBars = document.querySelectorAll('[role="group"]');
  if (!actionBars.length) return;

  actionBars.forEach((bar) => {
    if (bar.querySelector(".nostr-like-btn")) return;

    const tweet = bar.closest('article');
    if (!tweet) return;

    const link = tweet.querySelector('a[href*="/status/"]');
    if (!link) return;

    const tweetId = link.href.split("/status/")[1];

    const button = document.createElement("button");
    button.className = "nostr-like-btn";
    button.innerHTML = "⚡ Nostr Like";

    button.onclick = () => {
      console.log("🔥 Clicked tweet:", tweetId);

      window.postMessage({
        type: "NOSTR_LIKE_CLICK",
        tweetId: tweetId
      }, "*");

      // ✅ Update ONLY this button UI
      button.innerHTML = "✅ Liked";
      button.style.backgroundColor = "#4CAF50";
    };

    bar.appendChild(button);
  });
}

// Handle SPA navigation
setInterval(addNostrLikeButton, 2000);

// Global LIKE_SUCCESS listener removed to ensure only the clicked button updates