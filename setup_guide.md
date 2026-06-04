# 🛠️ Discord Setup & Security Configuration Guide
## Project: Trench Chimps | NXT Wave

This guide details how to build, secure, and automate the **Trench Chimps** Discord server. Follow these instructions step-by-step to achieve a premium, secure community environment.

---

## 📌 Phase 1: Initialize Server from Template

Setting up a Discord server manually with precise permission overrides for 20+ channels and 8+ roles can take hours and is prone to human error. Instead, Discord supports **Guild Templates**.

### Option A: Create a Server Template (Recommended)
You can create a server and configure the baseline layout, then export it as a template. Alternatively, you can use pre-made Web3 layouts and adapt them.
1. Create a new Discord Server (select "Create My Own").
2. Set the server name to **Trench Chimps | NXT Wave**.
3. Set the region and upload a premium server icon (we can generate a high-quality server icon asset if needed!).

### Option B: Channel & Role Creation Checklist
If building manually, reference the schema in [server_layout.json](file:///Users/mo/.gemini/antigravity-ide/scratch/trench-chimps-discord/server_layout.json) to set up:
- Roles in exact order of hierarchy (highest role at the top).
- Categories with correct category-level permission overrides.
- Channels set to inherit category permissions, except for `#verify-here` and `#bot-commands` which require custom overrides.

---

## 🔒 Phase 2: Role Permissions & Security Hardening

To prevent scammers from hijacking your server, configure your roles with these security settings:

### 1. `@everyone` (Default Role)
*   **Disabled Permissions**:
    *   `Send Messages` (Set to FALSE globally)
    *   `Create Instant Invite` (Optional: Disable if you want controlled growth)
    *   `Mention @everyone, @here, and All Roles` (MUST BE DISABLED)
    *   `Attach Files` & `Embed Links` (DISABLED)
    *   `Use External Emojis` (DISABLED)
*   **Enabled Permissions**:
    *   `View Channels` (Only enabled for the Information and Entry Way categories)

### 2. `Verified Human` (Role given after Captcha check)
*   **Enabled Permissions**:
    *   `View Channels`
    *   `Send Messages`
    *   `Add Reactions`
*   **Disabled Permissions**:
    *   `Embed Links` (Highly recommended to disable in `#general-chat` to block drainer link spam; verified members can post links in a `#links-sharing` or `#bot-commands` channel if needed, or link sharing can be reserved for `Trench Chimp` holders).
    *   `Attach Files` (Disable in general chat; enable in `#hype-and-memes` only).
    *   `Mention @everyone, @here, and All Roles` (DISABLED).

### 3. Moderation & Admin Security
*   **2FA Requirement**: In Server Settings -> Safety Setup, enable **"Require 2-Factor Authentication for Moderation Actions"**. This protects the server if a moderator's account gets compromised without 2FA.
*   **No Admin Roles for Bots**: Never give any utility bot the `ADMINISTRATOR` permission unless absolutely necessary. Give them only the permissions they need (e.g. `Manage Roles`, `Manage Channels`, `Send Messages`).

---

## 🤖 Phase 3: Bot Integrations & Verification

Invite these three standard tools to automate verification, token-gating, and safety.

### 🛡️ Bot 1: Wick Bot (Security & Anti-Raid)
Wick is an advanced security bot designed to protect Discord servers from raids, nukes, and rogue administrators.
1. Invite Wick Bot via [wickbot.com](https://wickbot.com/).
2. Drag the **Wick** role to the very top of your role list (just below Founders/Commanders).
3. **Configure Verification (Captcha)**:
   - Run `/verification setup` in `#verify-here`.
   - Set the verification type to **Web Captcha** (prevents automated bot accounts from solving it).
   - Configure Wick to assign the **Verified Human** role upon successful verification.
4. **Enable Anti-Nuke Settings**:
   - Wick automatically monitors moderator actions. If a compromise occurs (e.g., a moderator account begins deleting channels, kicking members, or creating webhooks), Wick will strip them of their roles and quarantine them.

### 🔑 Bot 2: Guild.xyz (Token Gating)
Guild.xyz is the industry standard for verifying Ethereum NFT holdings and granting roles.
1. Go to [guild.xyz](https://guild.xyz/) and select **Create Guild**.
2. Connect your wallet (e.g. MetaMask) and select your Discord server.
3. Create a **Guild Reward** targeting your Discord:
   - Target Role: **Trench Chimp (Holder)**.
   - Requirement: **ERC-721 / NFT** -> Choose Ethereum network and enter your Trench Chimps contract address.
   - Amount: `1` NFT.
4. Create an additional reward role:
   - Target Role: **Elite Chimp (Whale)**.
   - Requirement: Same NFT collection, but Amount: `5` NFTs.
5. In `#holder-verify`, Guild.xyz will automatically post a verification embed button. Users click it, sign a message (gasless), and get their roles.

### 🤖 Bot 3: Carl-bot (Utility & Moderation Logs)
Use Carl-bot to post clean welcome messages, configure reactions, and handle log tracking.
1. Invite Carl-bot via [carl.gg](https://carl.gg/).
2. Go to the dashboard and enable **Logging**:
   - Redirect `Member Joins/Leaves`, `Message Deletes`, and `Role Changes` to `#bot-logs`.
3. Set up the welcome message in `#general-chat`:
   > "Welcome {user} to the Trenches! 🍌 Make sure to verify your wallet in `#holder-verify` if you own a Trench Chimp."

---

## 📋 Pre-Launch Verification Checklist

Before opening the server to the public:
1. [ ] **Test @everyone Overrides**: Ask a friend or use a secondary Discord account to join. Check if you can read channels before verifying.
2. [ ] **Test Verification Flow**: Complete the captcha challenge using a test account. Ensure the `Verified Human` role is assigned and the user gains access to the general lounge.
3. [ ] **Test Link Block**: Try posting a URL as a `Verified Human` in `#general-chat`. The message should fail to send or the link preview should be suppressed depending on your configuration.
4. [ ] **Verify Audit Logs**: Confirm that bot logs are populating in `#bot-logs` when test messages are deleted or test roles are changed.
5. [ ] **Check Guild.xyz**: Make a test purchase or assign a test NFT to a wallet and verify that Guild.xyz awards the correct role.
