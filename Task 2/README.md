# 🔍 Nostr Pubkey Crawler with X.com Mapping

## 📦 Installation

### 1️⃣ Install dependencies

npm install

### 2️⃣ Install required packages

npm install nostr-tools ws

---

## ▶️ How to Run

node nostr_crawler.js

---

## 🧠 Crawling Strategy

This crawler discovers Nostr identities and maps them to X.com (Twitter) handles.

### Step-by-step:

1. Connect to multiple Nostr relays using WebSocket

2. Subscribe to **kind: 0** metadata events (user profiles)

3. Extract profile data:

   * pubkey
   * name / display_name
   * bio (about field)
   * website
   * tags (for identity proofs)

4. Filter relevant users using keywords:

   * bitcoin, btc, nostr, lightning, satoshi, sats, hodl

5. Remove:

   * bot / automated accounts
   * duplicate pubkeys

6. 🔗 Extract X.com (Twitter) handles using multiple sources:

   * **NIP-39 identity tags**

     ```
     ["i", "twitter:username"]
     ```

   * **Profile fields**

     ```
     content.twitter
     content.x
     ```

   * **Website field**

     ```
     https://x.com/username
     https://twitter.com/username
     ```

   * **Bio URLs**

     ```
     "follow me: https://x.com/username"
     ```

7. ✅ Apply strict validation:

   * Only allow valid handles (3–15 characters)
   * Reject invalid / fake values

8. Convert pubkey → npub using `nostr-tools`

9. Output confirmed:

   ```
   X handle ↔ Nostr pubkey mapping
   ```

---

## 📤 Output Format

### ✅ Mapped Profiles

```
─── #1 ─────────────────────────
name     : Example User
npub     : npub1xyz...
X handle : @username
X link   : https://x.com/username
bio      : Bitcoin user...
source   : website / NIP-39 / bio
```

---

## 📊 Summary Output

```
Scanned: 500+
Relevant: 20
X mapped: 3
```

---

## ⚠️ Notes

* Not all Nostr users link their X.com accounts
* Therefore, X mapping count may be low
* This is a **data limitation**, not a logic issue

---

## 🎯 Purpose

This crawler demonstrates a **real-world identity discovery strategy**:

* Discover Nostr users from relays
* Filter Bitcoin/Nostr community members
* Map them to X.com identities when available

This mapping can be used for:

* identity linking
* social graph building
* seeding databases (e.g., Firestore)

---

## 🚀 Future Improvements

* Use Nostr indexers for better coverage
* Integrate X API / scraping for reverse mapping
* Store results in a database for continuous updates

---
