# 🔍 Nostr Pubkey Crawler
## 📦 Installation

### 1️⃣ Install dependencies
npm install

### 2️⃣ Install required packages
npm install nostr-tools ws

---

## ▶️ How to Run

node nostr_crawler.js

---


## 🔍 Crawling Strategy

1. Connect to multiple Nostr relays via WebSocket
2. Subscribe to metadata events (kind: 0)
3. Extract:
   - pubkey
   - user bio (about field)
4. Filter users using keywords:
   - bitcoin, btc, nostr, lightning, satoshi
5. Remove bots and duplicates
6. Convert pubkey → npub using nostr-tools
7. Collect top 10 relevant profiles

---

## 📤 Output Format

| pubkey | bio | npub |
|--------|-----|------|
| 3b90a8... | Bitcoin user bio text | npub1xyz... |
| a6467c... | Nostr developer | npub1abc... |

---
