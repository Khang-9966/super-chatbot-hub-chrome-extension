# super-chatbot

`super-chatbot` is a local Chrome MV3 extension for orchestrating multiple logged-in chatbot web tabs from one side panel.

The extension does not use provider APIs, API keys, or a backend server. It operates the chatbot websites already open in your browser, similar to typing into each tab manually.

## What It Does

- Uses a selected lead bot as the coordinator.
- Lets the lead decide whether to answer directly or consult other bots.
- Sends worker prompts to selected bot tabs when comparison is useful.
- Collects worker answers, then sends them back to the lead for final synthesis.
- Shows progress steps, intermediate worker answers, and the final answer in one side panel.
- Stores local conversation history in browser storage.
- Opens fresh chats across currently open bot tabs when starting a new conversation.

## Supported Bots

| Bot | Supported URLs | New Chat URL |
| --- | --- | --- |
| ChatGPT | `chatgpt.com`, `chat.openai.com` | `https://chatgpt.com/` |
| Claude | `claude.ai` | `https://claude.ai/new` |
| Gemini | `gemini.google.com` | `https://gemini.google.com/app` |
| Grok | `grok.com`, `x.com/i/grok` | `https://grok.com/` |
| DeepSeek | `chat.deepseek.com` | `https://chat.deepseek.com/` |
| Kimi | `kimi.com`, `www.kimi.com` | `https://www.kimi.com/` |
| Perplexity | `perplexity.ai`, `www.perplexity.ai` | `https://perplexity.ai/` |
| Qwen | `qwen.ai`, `chat.qwen.ai` | `https://chat.qwen.ai/` |
| Z.ai | `z.ai`, `chat.z.ai` | `https://z.ai/` |

## Installation

1. Open Chrome and go to `chrome://extensions`.
2. Enable `Developer mode`.
3. Click `Load unpacked`.
4. Select this repository folder.
5. Open and sign in to the chatbot websites you want to use.
6. Click the `super-chatbot` extension icon to open the side panel.

## Usage

1. Open the side panel.
2. Choose the lead bot from the `Lead` selector.
3. Type a question.
4. Press `Enter` to send.

Keyboard behavior:

- `Enter`: send.
- `Shift+Enter`: insert a new line.

The lead bot receives the user question first. For simple questions, it can answer directly. For questions that benefit from cross-checking, it returns a bot plan; the extension calls the worker bots and sends their answers back to the lead for synthesis.

## Orchestration Flow

```text
User prompt
  ↓
Lead planning
  ↓
Direct answer OR worker bot plan
  ↓
Worker bot calls, if needed
  ↓
Lead synthesis
  ↓
Final answer in side panel
```

The internal bot plan has this shape:

```json
{
  "bots": ["gpt", "perplexity"],
  "questions": {
    "gpt": "same or rewritten question for GPT",
    "perplexity": "same or rewritten question for Perplexity"
  },
  "reason": "short reason"
}
```

Users do not need to write this JSON. It is produced by the lead bot and parsed by the extension.

## New Conversation Behavior

Starting a new conversation does two things:

1. Creates a fresh local conversation in the side panel.
2. Navigates all currently open supported bot tabs to their new-chat URL.

Navigation is started in parallel for speed. After that, the extension switches through each bot tab sequentially to let the page finish loading and render properly.

Each bot status pill also has a per-bot new-chat button.

## Foreground Tab Handling

Many chatbot web apps do not reliably render or finish responses in background tabs. The extension therefore activates bot tabs during key operations:

- Before submitting a prompt.
- While waiting for a response.
- While creating fresh chats.

This is intentional. It improves response completeness and avoids reading stale or partial DOM content from background tabs.

## Conversation History

Conversation history is stored locally in `localStorage`:

- `superChatbot.conversations.v1`
- `superChatbot.activeConversationId`

Current behavior:

- Keeps up to 30 conversations.
- Keeps up to 120 messages per conversation.
- Stores data only in the browser profile.
- Does not sync to a backend server.

Clearing browser extension storage can remove this history.

## Architecture

```text
manifest.json
src/background.js
src/content/botAgent.js
src/sidepanel/sidepanel.html
src/sidepanel/sidepanel.css
src/sidepanel/sidepanel.js
```

### `manifest.json`

Defines the MV3 extension:

- Chrome permissions: `tabs`, `windows`, `scripting`, `sidePanel`, `storage`.
- Host permissions for supported chatbot websites.
- Side panel entrypoint.
- Background service worker.
- Content script registration.

### `src/background.js`

Coordinates Chrome tabs and extension messages.

Responsibilities:

- Enables the global side panel.
- Finds open bot tabs.
- Reports bot status.
- Starts new-chat navigation.
- Activates tabs when foreground rendering is needed.
- Injects `botAgent.js` when needed.
- Sends submit messages to content scripts.
- Relays bot results back to the side panel.

Important message types:

- `MULTI_BOT_SUBMIT`
- `MULTI_BOT_GET_STATUS`
- `MULTI_BOT_NEW_CHAT`
- `MULTI_BOT_ACTIVATE_TAB`
- `MULTI_BOT_ACTIVATE_SENDER_TAB`
- `MULTI_BOT_RESULT`
- `MULTI_BOT_STATUS`

### `src/content/botAgent.js`

Runs inside chatbot pages and automates the provider UI.

Responsibilities:

- Finds the composer.
- Inserts the prompt.
- Sends the prompt.
- Waits for stable final output.
- Extracts the assistant response.
- Converts HTML to markdown-like text.
- Filters UI noise such as thinking states, buttons, references, action labels, and placeholders.
- Sends complete/error results back to the extension.

This is the most fragile part of the project because provider DOM structures change often.

### `src/sidepanel/sidepanel.js`

Controls the side panel application.

Responsibilities:

- Manages the selected lead bot.
- Stores and restores local conversations.
- Renders messages, progress steps, and fake streaming.
- Shows bot status pills.
- Displays intermediate worker answers as collapsible cards.
- Builds lead planning, worker, and synthesis prompts.
- Sends orchestration requests to the background service worker.

### `src/sidepanel/sidepanel.css`

Defines the side panel UI:

- Liquid/glass visual style.
- Bot status row.
- Conversation history chips.
- Message cards.
- Composer.
- Empty state.
- Step rail.
- Collapsed intermediate answers.

## Response Extraction

Each provider has custom selectors and completion rules in `src/content/botAgent.js`.

Examples:

- ChatGPT: waits for final assistant action controls.
- Claude: ignores transient `Working` states and waits for final action controls.
- Gemini: filters search/thinking UI and waits for stable output.
- DeepSeek: extracts the full assistant markdown container instead of individual paragraphs.
- Kimi: extracts only the answer markdown, not `Reference` actions.
- Perplexity: extracts final markdown result blocks.
- Z.ai: extracts the assistant response container and skips `Thought Process` / `Skip` UI.

## Development

There is no build step. Edit files directly and reload the unpacked extension.

Recommended loop:

1. Edit source files.
2. Open `chrome://extensions`.
3. Reload `super-chatbot`.
4. Refresh already-open chatbot tabs if content scripts changed.
5. Open the side panel and test.

Useful checks:

```bash
node --check src/background.js
node --check src/content/botAgent.js
node --check src/sidepanel/sidepanel.js
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8'))"
```

## Troubleshooting

### Bot shows closed

Open the provider website in a normal Chrome tab and sign in. The extension only uses already-open matching tabs.

### Prompt is not sent

The provider likely changed its composer or send button DOM. Update that bot config in `src/content/botAgent.js`.

### Answer is partial, stale, or only UI text

The provider likely changed response markup or final-state controls. Inspect the live DOM and update that provider's collector/final-response detection in `src/content/botAgent.js`.

### Tab switching is visible

This is expected. Some providers do not reliably render in background tabs, so the extension activates tabs to force complete loading and response rendering.

### New chat did not fully load

Use the new conversation button again, or manually reload the provider tab. Some providers delay app hydration even after Chrome reports the page as loaded.

## Privacy And Data Flow

This extension has no backend. Data goes only to:

- The chatbot websites already open in your browser.
- Chrome local extension storage for conversation history.

The project does not operate a server and does not receive your prompts or responses.

Provider websites receive prompts exactly as if you typed them into those tabs manually.

## Limitations

- Web UI automation is fragile.
- Provider DOM changes can break sending or response extraction.
- Login walls, rate limits, capacity warnings, and provider plan limits still apply.
- Foreground tab switching is sometimes necessary for reliable rendering.
- Local history is not encrypted or synced by this project.
- The extension cannot bypass provider restrictions or use private provider APIs.

## Maintenance Checklist

When a provider breaks, inspect `src/content/botAgent.js` first:

1. Composer selectors.
2. Send button selectors.
3. Busy/stop selectors.
4. Response selectors.
5. Final-response/action-bar detection.
6. UI text filters for placeholders and transient states.
7. HTML-to-markdown cleanup rules.

When orchestration breaks, inspect:

1. `src/sidepanel/sidepanel.js` for prompt flow and state handling.
2. `src/background.js` for tab discovery, activation, and message routing.
3. `manifest.json` for host permissions and content script matches.

## Project Status

This is a local MV3 extension for personal multi-chatbot orchestration. It is useful for daily comparison and synthesis workflows, but it should be reviewed carefully before organizational use or public distribution.
