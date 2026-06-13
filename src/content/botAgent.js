const BOT_AGENT_VERSION = 3;
const BOT_AGENT_SUBMIT_TYPE = "BOT_AGENT_SUBMIT_V2";

const BOT_CONFIGS = {
  gpt: {
    id: "gpt",
    composerSelectors: [
      "#prompt-textarea",
      "textarea[data-id='root']",
      "textarea",
      "div[contenteditable='true']"
    ],
    sendSelectors: [
      "button[data-testid='send-button']",
      "button[aria-label='Send prompt']",
      "button[aria-label='Send message']"
    ],
    responseSelectors: [
      "[data-message-author-role='assistant']",
      ".markdown"
    ],
    busySelectors: [
      "button[data-testid='stop-button']",
      "button[aria-label='Stop generating']",
      "button[aria-label='Stop streaming']",
      "button[aria-label='Stop response']"
    ],
    settleMs: 2500,
    forcedSettleMs: 5000
  },
  claude: {
    id: "claude",
    composerSelectors: [
      "div[contenteditable='true']",
      "textarea"
    ],
    sendSelectors: [
      "button[aria-label='Send Message']",
      "button[aria-label='Send message']",
      "button[type='submit']"
    ],
    responseSelectors: [
      "[data-is-streaming='false']",
      "[data-testid='assistant-message']",
      "[data-testid='message-row']",
      ".font-claude-message",
      ".prose"
    ],
    busySelectors: [
      "button[aria-label='Stop Response']",
      "button[aria-label='Stop response']"
    ],
    settleMs: 2500,
    forcedSettleMs: 5000
  },
  gemini: {
    id: "gemini",
    composerSelectors: [
      "rich-textarea [contenteditable='true'][aria-label]",
      "rich-textarea .ql-editor[contenteditable='true']",
      "rich-textarea div[contenteditable='true']",
      "[aria-label*='Enter a prompt'][contenteditable='true']",
      "[aria-label*='Message Gemini'][contenteditable='true']",
      "div.ql-editor[contenteditable='true']",
      "div[contenteditable='true']",
      "textarea"
    ],
    sendSelectors: [
      "button[aria-label*='Send']",
      "button[mattooltip='Send message']",
      "button[aria-label='Send message']",
      "button[aria-label='Submit']",
      "button.send-button"
    ],
    responseSelectors: [
      "model-response",
      "message-content",
      ".model-response-text",
      ".response-container",
      ".markdown"
    ],
    busySelectors: [
      "button[aria-label='Stop response']",
      "button[aria-label*='Stop']"
    ],
    settleMs: 4500,
    forcedSettleMs: 7000,
    fallbackAfterMs: 12_000,
    submitDelayMs: 1200,
    sendButtonWaitMs: 6000,
    useHtmlForMultilineComposer: true,
    verifyComposerInput: true
  },
  grok: {
    id: "grok",
    composerSelectors: [
      "textarea",
      "div[contenteditable='true']"
    ],
    sendSelectors: [
      "button[aria-label='Send']",
      "button[aria-label='Submit']",
      "button[type='submit']"
    ],
    responseSelectors: [
      "[data-testid='assistant-message']",
      "[data-testid='messageText']",
      ".markdown"
    ],
    busySelectors: [
      "button[aria-label='Stop']",
      "button[aria-label='Stop generating']"
    ],
    settleMs: 2500,
    forcedSettleMs: 5000
  },
  deepseek: {
    id: "deepseek",
    composerSelectors: [
      "textarea",
      "div[contenteditable='true']"
    ],
    sendSelectors: [
      "button[aria-label*='Send']",
      "button[aria-label*='send']",
      "button[type='submit']"
    ],
    responseSelectors: [
      "[class*='markdown']",
      "[class*='message']",
      ".markdown"
    ],
    busySelectors: [
      "button[aria-label*='Stop']",
      "button[aria-label*='stop']"
    ],
    settleMs: 3000,
    forcedSettleMs: 6500
  },
  kimi: {
    id: "kimi",
    composerSelectors: [
      "textarea",
      "div[contenteditable='true']"
    ],
    sendSelectors: [
      "button[aria-label*='Send']",
      "button[aria-label*='send']",
      "button[type='submit']"
    ],
    responseSelectors: [
      "[class*='markdown']",
      "[class*='message']",
      ".markdown"
    ],
    busySelectors: [
      "button[aria-label*='Stop']",
      "button[aria-label*='stop']"
    ],
    settleMs: 3500,
    forcedSettleMs: 7000
  },
  perplexity: {
    id: "perplexity",
    composerSelectors: [
      "textarea[placeholder*='Ask']",
      "textarea[placeholder*='Follow']",
      "input[placeholder*='Ask']",
      "input[placeholder*='Follow']",
      "textarea[aria-label*='Ask']",
      "textarea[aria-label*='Message']",
      "input[aria-label*='Ask']",
      "input[aria-label*='Message']",
      "div[contenteditable='true'][role='textbox']",
      "div[contenteditable='plaintext-only'][role='textbox']",
      "[role='textbox'][contenteditable='true']",
      "[role='textbox'][contenteditable='plaintext-only']",
      "[role='textbox']",
      ".ProseMirror[contenteditable='true']",
      ".ProseMirror[contenteditable='plaintext-only']",
      "[data-lexical-editor='true']",
      "[data-testid*='ask'] textarea",
      "[data-testid*='ask'] input",
      "[data-testid*='ask'] [contenteditable='true']",
      "[data-testid*='ask'] [contenteditable='plaintext-only']",
      "[data-testid*='composer'] textarea",
      "[data-testid*='composer'] input",
      "[data-testid*='composer'] [contenteditable='true']",
      "[data-testid*='composer'] [contenteditable='plaintext-only']",
      "[contenteditable]:not([contenteditable='false'])",
      "textarea",
      "input[type='text']",
      "input:not([type])",
      "div[contenteditable='true']"
    ],
    sendSelectors: [
      "button[aria-label*='Submit']",
      "button[aria-label*='Send']",
      "button[data-testid*='submit']",
      "button[data-testid*='send']",
      "button:has(svg[data-icon='arrow-up'])",
      "button[type='submit']"
    ],
    responseSelectors: [
      "[id^='markdown-content-']",
      "[data-renderer='lm']"
    ],
    busySelectors: [
      "button[aria-label*='Stop']",
      "button[aria-label*='stop']"
    ],
    settleMs: 4500,
    forcedSettleMs: 8500,
    fallbackAfterMs: 14_000
  },
  qwen: {
    id: "qwen",
    composerSelectors: [
      "textarea",
      "div[contenteditable='true']"
    ],
    sendSelectors: [
      "button[aria-label*='Send']",
      "button[aria-label*='send']",
      "button[type='submit']"
    ],
    responseSelectors: [
      "[class*='markdown']",
      "[class*='message']",
      ".markdown"
    ],
    busySelectors: [
      "button[aria-label*='Stop']",
      "button[aria-label*='stop']"
    ],
    settleMs: 3500,
    forcedSettleMs: 7000
  },
  zai: {
    id: "zai",
    composerSelectors: [
      "textarea",
      "div[contenteditable='true']"
    ],
    sendSelectors: [
      "button[aria-label*='Send']",
      "button[aria-label*='send']",
      "button[type='submit']"
    ],
    responseSelectors: [
      "[class*='markdown']",
      "[class*='message']",
      ".markdown"
    ],
    busySelectors: [
      "button[aria-label*='Stop']",
      "button[aria-label*='stop']"
    ],
    settleMs: 3500,
    forcedSettleMs: 7000
  }
};

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "BOT_AGENT_PING" || message?.type === "BOT_AGENT_PING_V2") {
    sendResponse({ ok: true, version: BOT_AGENT_VERSION });
    return false;
  }

  if (message?.type !== BOT_AGENT_SUBMIT_TYPE) {
    return false;
  }

  submitToBot(message.payload)
    .catch((error) => {
      sendResult({
        botId: message.payload.botId,
        label: message.payload.label,
        jobId: message.payload.jobId,
        meta: message.payload.meta,
        status: "error",
        error: error.message
      });
    });

  sendResponse({ ok: true });
  return false;
});

async function submitToBot({ botId, label, prompt, jobId, meta }) {
  const config = BOT_CONFIGS[botId];
  if (!config) {
    throw new Error(`Unsupported bot: ${botId}`);
  }

  const beforeSnapshot = createResponseSnapshot(config, prompt);
  const composer = await waitForComposer(config, 10_000);
  await setComposerValue(composer, prompt, config);
  if (config.verifyComposerInput) {
    await waitForComposerValue(composer, prompt, 4_000);
  }
  if (config.submitDelayMs) {
    await delay(config.submitDelayMs);
  }
  await submitPromptMessage(composer, config);

  sendResult({ botId, label, jobId, meta, status: "submitted" });

  await requestForegroundForRead();
  const answer = await waitForStableAnswer(config, beforeSnapshot, prompt, 180_000);
  sendResult({
    botId,
    label,
    jobId,
    meta,
    status: "complete",
    answer
  });
}

async function waitForStableAnswer(config, beforeSnapshot, prompt, timeoutMs) {
  const startedAt = Date.now();
  let lastItem = null;
  let lastText = "";
  let lastChangedAt = Date.now();
  let maxLengthSeen = 0;
  let lastForegroundRequestAt = 0;

  while (Date.now() - startedAt < timeoutMs) {
    if (Date.now() - lastForegroundRequestAt > 7000) {
      lastForegroundRequestAt = Date.now();
      await requestForegroundForRead();
    }

    const latestItem = findLatestNewResponse(config, beforeSnapshot, prompt);
    const latestText = latestItem?.text || "";
    const isNewText = Boolean(latestText);

    if (isNewText && (latestText !== lastText || latestText.length > maxLengthSeen)) {
      lastItem = latestItem;
      lastText = latestText;
      maxLengthSeen = Math.max(maxLengthSeen, latestText.length);
      lastChangedAt = Date.now();
    }

    const stableEnough = lastText && Date.now() - lastChangedAt > (config.settleMs || 2500);
    const botIsBusy = hasVisibleElement(config.busySelectors);

    if (stableEnough && (!botIsBusy || Date.now() - lastChangedAt > (config.forcedSettleMs || 5000))) {
      return finalizeAnswer(lastItem, lastText, config);
    }

    const fallbackReady = config.fallbackAfterMs && lastText && Date.now() - lastChangedAt > config.fallbackAfterMs;
    if (fallbackReady) {
      return finalizeAnswer(lastItem, lastText, config);
    }

    await delay(750);
  }

  if (lastItem) {
    return finalizeAnswer(lastItem, lastText, config);
  }

  throw new Error(`Timed out waiting for response. Matched responses: ${collectResponseTexts(config, prompt).length}`);
}

async function requestForegroundForRead() {
  try {
    await chrome.runtime.sendMessage({ type: "MULTI_BOT_ACTIVATE_SENDER_TAB" });
    await delay(700);
  } catch {
    // If activation is unavailable, keep polling instead of failing the bot run.
  }
}

function finalizeAnswer(item, fallbackText, config) {
  const cleanedFallback = cleanFinalMarkdown(fallbackText);

  if (item?.node) {
    try {
      const markdown = htmlToMarkdown(item.node);
      if (markdown) {
        const cleanedMarkdown = cleanFinalMarkdown(markdown);
        if (shouldPreferPlainTextFallback(config, cleanedMarkdown, cleanedFallback)) {
          return cleanedFallback;
        }
        return cleanedMarkdown;
      }
    } catch {
      // Fall back to the plain-text snapshot below.
    }
  }

  return cleanedFallback;
}

function shouldPreferPlainTextFallback(config, markdown, fallbackText) {
  if (config?.id !== "gpt" || !fallbackText) {
    return false;
  }
  if (hasMarkdownFormatting(markdown)) {
    return false;
  }

  const markdownLines = countMeaningfulLines(markdown);
  const fallbackLines = countMeaningfulLines(fallbackText);
  return fallbackLines >= 2 && markdownLines < fallbackLines;
}

function hasMarkdownFormatting(text) {
  return /(^|\n)\s{0,3}(#{1,6}\s|[-*+]\s|\d+[.)]\s|>\s|```)|(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\[[^\]]+\]\([^)]+\))/m.test(text);
}

function countMeaningfulLines(text) {
  return normalizeText(text)
    .split("\n")
    .filter((line) => line.trim())
    .length;
}

function cleanFinalMarkdown(text) {
  return stripReferenceLinks(normalizeText(text))
    .split("\n")
    .filter((line) => {
      const trimmed = line.trim();
      return !isGenericUiLine(trimmed) && !isClaudeUiLine(trimmed);
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function stripReferenceLinks(text) {
  return text
    .replace(/\[[^\]]+\]\((?:[^)]*[?&]utm_source=chatgpt\.com[^)]*)\)/gi, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/[ \t]{2,}/g, " ");
}

async function setComposerValue(element, value, config) {
  const target = getEditableTarget(element);
  element.focus();

  if (target !== element) {
    target.focus();
  }

  if (target.tagName === "TEXTAREA" || target.tagName === "INPUT") {
    const prototype = Object.getPrototypeOf(target);
    const descriptor = Object.getOwnPropertyDescriptor(prototype, "value");
    descriptor?.set?.call(target, value);
    target.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertReplacementText", data: value }));
    target.dispatchEvent(new Event("change", { bubbles: true }));
    return;
  }

  if (document.activeElement !== target) {
    target.focus();
  }

  if (config?.useHtmlForMultilineComposer && await insertComposerHtmlValue(target, value)) {
    target.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertReplacementText", data: value }));
    target.dispatchEvent(new Event("change", { bubbles: true }));
    return;
  }

  if (config?.usePasteForComposer && await pasteComposerValue(target, value)) {
    target.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertFromPaste", data: value }));
    target.dispatchEvent(new Event("change", { bubbles: true }));
    return;
  }

  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(target);
  selection?.removeAllRanges();
  selection?.addRange(range);

  document.execCommand("selectAll", false);
  document.execCommand("delete", false);
  const inserted = document.execCommand("insertText", false, value);
  if (!inserted || !composerContainsValue(target, value)) {
    target.replaceChildren(document.createTextNode(value));
  }
  target.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertReplacementText", data: value }));
  target.dispatchEvent(new Event("change", { bubbles: true }));
}

async function insertComposerHtmlValue(target, value) {
  clearEditableTarget(target);

  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(target);
  range.collapse(true);
  selection?.removeAllRanges();
  selection?.addRange(range);

  const html = textToEditableHtml(value);
  const inserted = document.execCommand("insertHTML", false, html);
  await delay(100);

  return inserted && composerContainsValue(target, value);
}

function textToEditableHtml(text) {
  return String(text || "")
    .split("\n")
    .map((line) => line.trim() ? `<p>${escapeHtml(line)}</p>` : "<p><br></p>")
    .join("");
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function pasteComposerValue(target, value) {
  clearEditableTarget(target);

  try {
    const data = new DataTransfer();
    data.setData("text/plain", value);
    const event = new ClipboardEvent("paste", {
      bubbles: true,
      cancelable: true,
      clipboardData: data
    });
    target.dispatchEvent(event);
    await delay(100);
    return composerContainsValue(target, value);
  } catch {
    return false;
  }
}

function clearEditableTarget(target) {
  target.focus();
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(target);
  selection?.removeAllRanges();
  selection?.addRange(range);
  document.execCommand("selectAll", false);
  document.execCommand("delete", false);
}

async function waitForComposer(config, timeoutMs) {
  if (config.id === "gemini") {
    return waitForGeminiComposer(config, timeoutMs);
  }

  if (config.id !== "perplexity") {
    return waitForElement(config.composerSelectors, timeoutMs);
  }

  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const element = findFirstVisible(config.composerSelectors) || findPerplexityComposerFallback();
    if (element) {
      return element;
    }
    await delay(250);
  }

  throw new Error(`Could not find element: ${config.composerSelectors.join(", ")}`);
}

async function waitForGeminiComposer(config, timeoutMs) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    const element = findGeminiComposer(config.composerSelectors);
    if (element) {
      return element;
    }
    await delay(250);
  }

  throw new Error(`Could not find element: ${config.composerSelectors.join(", ")}`);
}

function findGeminiComposer(selectors) {
  const candidates = Array.from(document.querySelectorAll(selectors.join(", ")))
    .filter(isVisible)
    .map((element) => ({ element, score: getGeminiComposerScore(element) }))
    .filter((candidate) => candidate.score > 0)
    .sort((left, right) => right.score - left.score);

  return candidates[0]?.element || null;
}

function getGeminiComposerScore(element) {
  const context = [
    element.getAttribute("aria-label"),
    element.getAttribute("placeholder"),
    element.getAttribute("data-placeholder"),
    element.className,
    element.closest("rich-textarea")?.tagName,
    element.closest("form")?.innerText
  ].filter(Boolean).join(" ").toLowerCase();

  let score = 0;
  if (element.closest("rich-textarea")) {
    score += 5;
  }
  if (element.matches("textarea, input, [contenteditable]:not([contenteditable='false']), [role='textbox']")) {
    score += 2;
  }
  if (/prompt|message|gemini|enter|ask/.test(context)) {
    score += 3;
  }
  if (/response|answer|model-response|markdown/.test(context)) {
    score -= 4;
  }
  if (element.getBoundingClientRect().top > window.innerHeight * 0.45) {
    score += 1;
  }

  return score;
}

function findPerplexityComposerFallback() {
  const candidates = Array.from(document.querySelectorAll([
    "textarea",
    "input[type='text']",
    "input:not([type])",
    "[contenteditable]:not([contenteditable='false'])",
    "[role='textbox']",
    ".ProseMirror",
    "[data-lexical-editor='true']"
  ].join(", ")))
    .filter(isVisible);

  return candidates.find((element) => {
    const text = [
      element.getAttribute("placeholder"),
      element.getAttribute("aria-label"),
      element.getAttribute("data-placeholder"),
      element.closest("form")?.innerText,
      element.closest("[data-testid]")?.getAttribute("data-testid"),
      element.closest("main")?.innerText?.slice(0, 300)
    ].filter(Boolean).join(" ").toLowerCase();

    return /ask|follow|message|search|anything|perplexity|assistant|composer|prompt|what do you want to know/.test(text);
  }) || candidates.at(-1) || null;
}

function getEditableTarget(element) {
  if (element.tagName === "TEXTAREA" || element.tagName === "INPUT" || element.isContentEditable || element.getAttribute("contenteditable")) {
    return element;
  }

  return element.querySelector("textarea, input, [contenteditable]:not([contenteditable='false']), [role='textbox']") || element;
}

function composerContainsValue(element, value) {
  const current = normalizeComposerComparableText(getComposerCurrentText(element));
  const expected = normalizeComposerComparableText(value);
  if (!expected) {
    return false;
  }
  if (expected.length <= 80) {
    return current.includes(expected);
  }

  return current.includes(expected.slice(0, 80)) && current.includes(expected.slice(-80));
}

function getComposerCurrentText(element) {
  if (element.tagName === "TEXTAREA" || element.tagName === "INPUT") {
    return element.value || "";
  }

  return [
    element.innerText,
    element.textContent,
    element.value
  ].filter(Boolean).join("\n");
}

function normalizeComposerComparableText(text) {
  return String(text || "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\u00A0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function waitForComposerValue(element, value, timeoutMs) {
  const target = getEditableTarget(element);
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    if (composerContainsValue(target, value)) {
      return;
    }
    await delay(150);
  }

  throw new Error("Composer did not receive full prompt.");
}

async function submitPromptMessage(composer, config) {
  const sendButton = await waitForClickable(config.sendSelectors, config.sendButtonWaitMs || 2_000).catch(() => null);
  if (sendButton) {
    sendButton.click();
    return;
  }

  triggerEnterSubmit(getEditableTarget(composer));
}

async function waitForElement(selectors, timeoutMs) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    const element = findFirstVisible(selectors);
    if (element) {
      return element;
    }
    await delay(250);
  }

  throw new Error(`Could not find element: ${selectors.join(", ")}`);
}

async function waitForClickable(selectors, timeoutMs) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    const element = findFirstVisible(selectors);
    if (element && !element.disabled && element.getAttribute("aria-disabled") !== "true") {
      return element;
    }
    await delay(250);
  }

  throw new Error(`Could not find clickable send button: ${selectors.join(", ")}`);
}

function findFirstVisible(selectors) {
  for (const selector of selectors) {
    const element = Array.from(document.querySelectorAll(selector)).find(isVisible);
    if (element) {
      return element;
    }
  }

  return null;
}

function hasVisibleElement(selectors) {
  return Boolean(findFirstVisible(selectors));
}

function collectResponseTexts(config, prompt) {
  if (config.id === "gpt") {
    return collectGptResponseTexts(prompt);
  }
  if (config.id === "gemini") {
    return collectGeminiResponseTexts(prompt);
  }
  if (config.id === "claude") {
    return collectClaudeResponseTexts(prompt);
  }
  if (config.id === "deepseek") {
    return collectDeepSeekResponseTexts(prompt);
  }
  if (config.id === "grok") {
    return collectGrokResponseTexts(prompt);
  }
  if (config.id === "perplexity") {
    return collectPerplexityResponseTexts(prompt);
  }
  if (config.id === "kimi") {
    return collectKimiResponseTexts(prompt);
  }
  if (config.id === "qwen") {
    return collectActionGatedResponseTexts(prompt, isQwenFinalResponseNode, [
      ".response-message-content.phase-answer",
      ".response-message-content.t2t",
      ".custom-qwen-markdown",
      ".qwen-markdown"
    ]);
  }
  if (config.id === "zai") {
    return collectZaiResponseTexts(prompt);
  }

  const items = [];
  const seen = new Set();

  for (const selector of config.responseSelectors) {
    const elements = Array.from(document.querySelectorAll(selector)).filter(isVisible);
    for (const element of elements) {
      const text = cleanGenericResponseText(element.innerText || element.textContent || "");
      if (!text || seen.has(text) || isLikelyUserPrompt(text, prompt) || isIgnorableResponseText(text)) {
        continue;
      }
      seen.add(text);
      items.push({ node: element, text });
    }
  }

  return items;
}

function createResponseSnapshot(config, prompt) {
  const items = config.id === "claude"
    ? collectClaudeResponseTexts(prompt, { requireFinal: false })
    : collectResponseTexts(config, prompt);

  if (config.id === "claude") {
    return {
      type: "nodes",
      nodes: new WeakSet(items.map((item) => item.node)),
      texts: new Set(items.map((item) => item.text))
    };
  }

  return {
    type: "texts",
    texts: new Set(items.map((item) => item.text))
  };
}

function collectClaudeResponseTexts(prompt, options = {}) {
  const requireFinal = options.requireFinal !== false;
  const messageNodes = Array.from(document.querySelectorAll(
    "[data-testid='assistant-message'], [data-is-streaming], .font-claude-message"
  )).filter(isVisible);
  const fallbackNodes = messageNodes.length
    ? []
    : Array.from(document.querySelectorAll(".prose")).filter(isVisible);
  const nodes = requireFinal
    ? [...messageNodes, ...fallbackNodes].filter(isClaudeFinalResponseNode)
    : [...messageNodes, ...fallbackNodes];
  const items = [];
  const seen = new Set();

  for (const node of nodes) {
    const text = cleanClaudeText(node.innerText || node.textContent || "");
    if (!text || text === prompt || seen.has(text) || isLikelyUserPrompt(text, prompt) || isIgnorableResponseText(text)) {
      continue;
    }
    seen.add(text);
    items.push({ node, text });
  }

  return items;
}

function isClaudeFinalResponseNode(node) {
  const actionSelector = "[data-testid='action-bar-copy'], [data-testid='action-bar-retry'], button[aria-label='Copy']";
  let current = node;

  for (let depth = 0; current && depth < 8; depth += 1) {
    const directAction = Array.from(current.children || []).some((child) => (
      child.matches?.(actionSelector) || child.querySelector?.(actionSelector)
    ));
    if (current.matches?.(actionSelector) || directAction) {
      return true;
    }
    if (current.nextElementSibling?.matches?.(actionSelector) || current.nextElementSibling?.querySelector?.(actionSelector)) {
      return true;
    }
    current = current.parentElement;
  }

  return false;
}

function collectGptResponseTexts(prompt) {
  const assistantNodes = Array.from(document.querySelectorAll("[data-message-author-role='assistant']"))
    .filter(isVisible);
  const fallbackNodes = assistantNodes.length
    ? []
    : Array.from(document.querySelectorAll(".markdown"))
      .filter((node) => isVisible(node) && !node.closest("[data-message-author-role='user']"));
  const nodes = [...assistantNodes, ...fallbackNodes].filter(isGptFinalResponseNode);
  const items = [];
  const seen = new Set();

  for (const node of nodes) {
    const text = cleanGenericResponseText(node.innerText || node.textContent || "");
    if (!text || seen.has(text) || isLikelyUserPrompt(text, prompt) || isIgnorableResponseText(text)) {
      continue;
    }
    seen.add(text);
    items.push({ node, text });
  }

  return items;
}

function isGptFinalResponseNode(node) {
  const actionSelector = "[data-testid='copy-turn-action-button'], button[aria-label='Copy response']";
  const turn = findGptTurnContainer(node);
  if (turn) {
    return Boolean(turn.querySelector?.(actionSelector));
  }

  let current = node;
  for (let depth = 0; current && depth < 5; depth += 1) {
    const nextSiblingHasActions = current.nextElementSibling?.querySelector?.(actionSelector);
    if (nextSiblingHasActions) {
      return true;
    }
    current = current.parentElement;
  }

  return false;
}

function collectGrokResponseTexts(prompt) {
  const responseNodes = Array.from(document.querySelectorAll(
    "[data-testid='assistant-message'], [data-testid='messageText'], .markdown"
  )).filter((node) => isVisible(node) && isGrokFinalResponseNode(node));
  const items = [];
  const seen = new Set();

  for (const node of responseNodes) {
    const text = cleanGenericResponseText(node.innerText || node.textContent || "");
    if (!text || seen.has(text) || isLikelyUserPrompt(text, prompt) || isIgnorableResponseText(text)) {
      continue;
    }
    seen.add(text);
    items.push({ node, text });
  }

  return items;
}

function collectPerplexityResponseTexts(prompt) {
  const responseNodes = getPerplexityResponseNodes()
    .filter((node) => isVisible(node) && isPerplexityFinalResponseNode(node));
  const items = [];
  const seen = new Set();

  for (const node of responseNodes) {
    const text = cleanGenericResponseText(node.innerText || node.textContent || "");
    if (!text || seen.has(text) || isLikelyUserPrompt(text, prompt) || isIgnorableResponseText(text)) {
      continue;
    }
    seen.add(text);
    items.push({ node, text });
  }

  return items;
}

function collectDeepSeekResponseTexts(prompt) {
  const responseNodes = getDeepSeekResponseNodes().filter(isVisible);
  const items = [];
  const seen = new Set();

  for (const node of responseNodes) {
    const text = cleanGenericResponseText(node.innerText || node.textContent || "");
    if (!text || seen.has(text) || isLikelyUserPrompt(text, prompt) || isIgnorableResponseText(text)) {
      continue;
    }
    seen.add(text);
    items.push({ node, text });
  }

  return items;
}

function getDeepSeekResponseNodes() {
  const containers = Array.from(document.querySelectorAll([
    ".ds-assistant-message-main-content",
    ".ds-markdown.ds-assistant-message-main-content"
  ].join(", ")));

  if (containers.length) {
    return containers.filter((node, index, allNodes) => (
      allNodes.indexOf(node) === index
      && !allNodes.some((other) => other !== node && other.contains(node))
    ));
  }

  return Array.from(document.querySelectorAll([
    ".ds-markdown",
    "[class*='markdown']",
    ".markdown"
  ].join(", ")))
    .filter((node) => isDeepSeekFinalResponseNode(node))
    .filter((node, index, allNodes) => allNodes.indexOf(node) === index);
}

function collectKimiResponseTexts(prompt) {
  const responseNodes = getKimiResponseNodes().filter(isVisible);
  const items = [];
  const seen = new Set();

  for (const node of responseNodes) {
    const text = cleanGenericResponseText(node.innerText || node.textContent || "");
    if (!text || seen.has(text) || isLikelyUserPrompt(text, prompt) || isIgnorableResponseText(text)) {
      continue;
    }
    seen.add(text);
    items.push({ node, text });
  }

  return items;
}

function getKimiResponseNodes() {
  const markdownNodes = Array.from(document.querySelectorAll([
    ".segment-container .markdown-container .markdown",
    ".segment-content .markdown-container .markdown",
    ".markdown-container .markdown"
  ].join(", ")))
    .filter((node) => isKimiFinalResponseNode(node));

  return markdownNodes.filter((node, index, allNodes) => (
    allNodes.indexOf(node) === index
    && !allNodes.some((other) => other !== node && other.contains(node))
  ));
}

function collectZaiResponseTexts(prompt) {
  const responseNodes = getZaiResponseNodes().filter(isVisible);
  const items = [];
  const seen = new Set();

  for (const node of responseNodes) {
    const text = cleanGenericResponseText(getReadableResponseText(node));
    if (!text || seen.has(text) || isLikelyUserPrompt(text, prompt) || isIgnorableResponseText(text)) {
      continue;
    }
    seen.add(text);
    items.push({ node, text });
  }

  return items;
}

function getZaiResponseNodes() {
  const nodes = Array.from(document.querySelectorAll([
    ".chat-assistant #response-content-container > .markdown-prose",
    ".chat-assistant [id='response-content-container'] > .markdown-prose",
    ".chat-assistant.markdown-prose #response-content-container > .markdown-prose"
  ].join(", ")));

  if (nodes.length) {
    return nodes.filter((node, index, allNodes) => (
      allNodes.indexOf(node) === index
      && !allNodes.some((other) => other !== node && other.contains(node))
    ));
  }

  return Array.from(document.querySelectorAll([
    ".response-message-content.phase-answer",
    ".response-message-content.t2t",
    ".custom-qwen-markdown",
    ".qwen-markdown",
    "[class*='markdown']",
    ".markdown"
  ].join(", ")))
    .filter((node) => isZaiFinalResponseNode(node))
    .filter((node, index, allNodes) => allNodes.indexOf(node) === index);
}

function getReadableResponseText(node) {
  try {
    const markdown = htmlToMarkdown(node);
    if (markdown) {
      return markdown;
    }
  } catch {
    // Fall back to DOM text below.
  }

  return node.innerText || node.textContent || "";
}

function collectActionGatedResponseTexts(prompt, isFinalResponseNode, selectors = [
  "[class*='markdown']",
  ".markdown",
  "[class*='message']",
  "[class*='assistant']",
  "[class*='segment']"
]) {
  const responseNodes = Array.from(document.querySelectorAll(selectors.join(", ")))
    .filter((node) => isVisible(node) && isFinalResponseNode(node));
  const items = [];
  const seen = new Set();

  for (const node of responseNodes) {
    const text = cleanGenericResponseText(node.innerText || node.textContent || "");
    if (!text || seen.has(text) || isLikelyUserPrompt(text, prompt) || isIgnorableResponseText(text)) {
      continue;
    }
    seen.add(text);
    items.push({ node, text });
  }

  return items;
}

function isDeepSeekFinalResponseNode(node) {
  return hasNearbyActionControls(node, [
    ".ds-flex .ds-button[role='button']",
    ".ds-button--iconLabelTertiary",
    ".ds-button--capsule",
    ".ds-icon",
    "[role='button'].ds-button"
  ]);
}

function isKimiFinalResponseNode(node) {
  return hasNearbyActionControls(node, [
    ".segment-assistant-actions-content",
    ".segment-assistant-actions-content .icon-button",
    "svg[name='Copy']",
    "svg[name='Refresh']",
    "svg[name='Share_a']",
    "svg[name='Like']",
    "svg[name='Dislike']"
  ]);
}

function isQwenFinalResponseNode(node) {
  return hasNearbyActionControls(node, [
    ".qwen-chat-package-comp-new-action-control-icons",
    ".qwen-chat-package-comp-new-action-control-container-copy",
    ".qwen-chat-package-comp-new-action-control-container-regenerate",
    ".qwen-chat-package-comp-new-action-control-container-good",
    ".qwen-chat-package-comp-new-action-control-container-bad",
    "use[href='#icon-line-copy-right']",
    "use[xlink\\:href='#icon-line-copy-right']",
    "use[href='#icon-line-arrow-rotate-right-02']",
    "use[xlink\\:href='#icon-line-arrow-rotate-right-02']"
  ]);
}

function isZaiFinalResponseNode(node) {
  return hasNearbyActionControls(node, [
    ".buttons",
    ".copy-response-button",
    ".regenerate-response-button",
    "[aria-label='Copy']",
    "[aria-label='Regenerate']"
  ]);
}

function hasNearbyActionControls(node, selectors) {
  const actionSelector = selectors.join(", ");
  let current = node;

  for (let depth = 0; current && depth < 9; depth += 1) {
    const directAction = Array.from(current.children || []).some((child) => (
      child.matches?.(actionSelector) || child.querySelector?.(actionSelector)
    ));
    if (current.matches?.(actionSelector) || directAction) {
      return true;
    }
    if (current.nextElementSibling?.matches?.(actionSelector) || current.nextElementSibling?.querySelector?.(actionSelector)) {
      return true;
    }
    current = current.parentElement;
  }

  return false;
}

function getPerplexityResponseNodes() {
  const markdownRoots = Array.from(document.querySelectorAll("[id^='markdown-content-']"));
  if (markdownRoots.length) {
    return markdownRoots;
  }

  return Array.from(document.querySelectorAll("[data-renderer='lm']"))
    .map((node) => node.closest("[id^='markdown-content-']") || node)
    .filter((node, index, allNodes) => allNodes.indexOf(node) === index);
}

function isPerplexityFinalResponseNode(node) {
  const actionSelector = "button[aria-label='Copy'], button[aria-label='Share'], button[aria-label='Rewrite Session']";
  let current = node;

  for (let depth = 0; current && depth < 9; depth += 1) {
    const directAction = Array.from(current.children || []).some((child) => (
      child.matches?.(actionSelector) || child.querySelector?.(actionSelector)
    ));
    if (current.matches?.(actionSelector) || directAction) {
      return true;
    }
    if (current.nextElementSibling?.matches?.(actionSelector) || current.nextElementSibling?.querySelector?.(actionSelector)) {
      return true;
    }
    current = current.parentElement;
  }

  return false;
}

function isGrokFinalResponseNode(node) {
  const actionSelector = ".action-buttons.last-response, .last-response button[aria-label='Copy']";
  let current = node;

  for (let depth = 0; current && depth < 8; depth += 1) {
    const directAction = Array.from(current.children || []).some((child) => (
      child.matches?.(actionSelector) || child.querySelector?.(actionSelector)
    ));
    if (current.matches?.(actionSelector) || directAction) {
      return true;
    }
    if (current.nextElementSibling?.matches?.(actionSelector) || current.nextElementSibling?.querySelector?.(actionSelector)) {
      return true;
    }
    current = current.parentElement;
  }

  return false;
}

function findGptTurnContainer(node) {
  let current = node;
  for (let depth = 0; current && depth < 10; depth += 1) {
    const testId = current.getAttribute?.("data-testid") || "";
    const className = String(current.className || "");
    if (
      testId.startsWith("conversation-turn-")
      || testId === "assistant-turn"
      || current.tagName === "ARTICLE"
      || className.includes("turn-messages")
    ) {
      return current;
    }
    current = current.parentElement;
  }

  return null;
}

function cleanClaudeText(text) {
  return normalizeText(text)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !isClaudeUiLine(line))
    .join("\n")
    .trim();
}

function isClaudeUiLine(line) {
  return /^(working|copy|retry|edit|share|read aloud|thumbs up|thumbs down|good response|bad response|add to project)$/i.test(line);
}

function isLikelyUserPrompt(text, prompt) {
  const normalizedText = normalizeComparableText(text);
  const normalizedPrompt = normalizeComparableText(prompt);
  const promptLead = normalizedPrompt.slice(0, 120);

  return normalizedText === normalizedPrompt
    || normalizedText.endsWith(` ${normalizedPrompt}`)
    || normalizedText.startsWith(`${normalizedPrompt} `)
    || (promptLead.length > 40 && normalizedText.includes(promptLead))
    || (normalizedText.length > 80 && normalizedPrompt.includes(normalizedText));
}

function cleanGenericResponseText(text) {
  return normalizeText(text)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !isGenericUiLine(line))
    .join("\n")
    .trim();
}

function isGenericUiLine(line) {
  return /^(thinking\b.*|analyzing disagreements|skip|copy|retry|edit|share|read aloud|good response|bad response|thumbs up|thumbs down|regenerate|stop generating)$/i.test(line);
}

function isIgnorableResponseText(text) {
  const normalized = normalizeComparableText(text);
  const normalizedNoDiacritics = removeVietnameseDiacritics(normalized);
  return /^(working|thinking|thinking for .*|analyzing disagreements|skip|đang suy nghĩ|đang nghĩ)$/.test(normalized)
    || /^(dang tim kiem tren web|tim kiem tren web|dang tim kiem|dang suy nghi|dang nghi|gemini da noi|thu gon|dang tim kiem tren web gemini da noi thu gon)$/.test(normalizedNoDiacritics)
    || /^(analyzing disagreements )?gemini da noi( thu gon)?$/.test(normalizedNoDiacritics)
    || /^high demand\b.*grok is under heavy usage right now\b/.test(normalized);
}

function normalizeComparableText(text) {
  return normalizeText(text)
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function collectGeminiResponseTexts(prompt) {
  const responseNodes = Array.from(document.querySelectorAll("model-response, message-content, .model-response-text, .response-container"))
    .filter(isVisible);
  const items = [];
  const seen = new Set();

  for (const node of responseNodes) {
    if (!isGeminiFinalResponseNode(node)) {
      continue;
    }

    const text = cleanGeminiText(node.innerText || node.textContent || "");
    if (!text || seen.has(text) || isLikelyUserPrompt(text, prompt) || isIgnorableResponseText(text)) {
      continue;
    }
    seen.add(text);
    items.push({ node, text });
  }

  return items;
}

function isGeminiFinalResponseNode(node) {
  const actionSelector = [
    "[class*='actions-container-v2']",
    "[data-test-id='copy-button']",
    "[data-test-id='share-and-export-menu-button']",
    "[data-test-id='regenerate-button']",
    "[data-test-id='thumb-up-button']",
    "copy-button",
    "regenerate-button",
    "thumb-up-button",
    "thumb-down-button"
  ].join(", ");
  let current = node;

  for (let depth = 0; current && depth < 8; depth += 1) {
    const hasActions = current.matches?.(actionSelector) || current.querySelector?.(actionSelector);
    if (hasActions) {
      return true;
    }

    const siblings = [current.nextElementSibling, current.previousElementSibling];
    if (siblings.some((sibling) => (
      sibling?.matches?.(actionSelector) || sibling?.querySelector?.(actionSelector)
    ))) {
      return true;
    }

    current = current.parentElement;
  }

  return false;
}

function cleanGeminiText(text) {
  return normalizeText(text)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !isGeminiUiLine(line))
    .join("\n")
    .trim();
}

function isGeminiUiLine(line) {
  const normalizedLine = normalizeComparableText(line);
  return /^(drafts?|show thinking|thinking|analyzing disagreements|copy|share|export|google it|double-check response|listen|more|thumbs up|thumbs down)$/i.test(line)
    || /^(dang tim kiem tren web|tim kiem tren web|dang tim kiem|dang suy nghi|hien suy nghi|gemini da noi|thu gon|mo rong|nghe|sao chep|chia se|xuat|tim tren google|kiem tra lai cau tra loi)$/.test(removeVietnameseDiacritics(normalizedLine))
    || /^(searching the web|searching|thinking|analyzing disagreements|gemini said|collapse|expand)$/.test(normalizedLine);
}

function removeVietnameseDiacritics(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

function findLatestNewResponse(config, beforeSnapshot, prompt) {
  const current = collectResponseTexts(config, prompt);

  if (beforeSnapshot?.type === "nodes" && config.id === "claude") {
    const freshByNode = current.filter((item) => !beforeSnapshot.nodes.has(item.node));
    const freshByText = current.filter((item) => !beforeSnapshot.texts.has(item.text));
    const fresh = freshByNode.length ? freshByNode : freshByText;
    return fresh[fresh.length - 1] || null;
  }

  const previous = beforeSnapshot?.texts || new Set();
  const fresh = current.filter((item) => !previous.has(item.text) && item.text !== prompt);
  return fresh[fresh.length - 1] || null;
}

function triggerEnterSubmit(element) {
  const eventInit = {
    bubbles: true,
    cancelable: true,
    composed: true,
    key: "Enter",
    code: "Enter",
    which: 13,
    keyCode: 13
  };

  element.dispatchEvent(new KeyboardEvent("keydown", eventInit));
  element.dispatchEvent(new KeyboardEvent("keypress", eventInit));
  element.dispatchEvent(new KeyboardEvent("keyup", eventInit));
}

function isVisible(element) {
  const rect = element.getBoundingClientRect();
  const style = window.getComputedStyle(element);
  return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
}

function normalizeText(text) {
  return text.replace(/\s+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

function htmlToMarkdown(root) {
  const blocks = [];
  blockNode(root, blocks);
  return blocks
    .map((block) => block.trim())
    .filter(Boolean)
    .join("\n\n");
}

function walkBlock(node, blocks) {
  for (const child of node.childNodes) {
    blockNode(child, blocks);
  }
}

function blockNode(node, blocks) {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = collapseInlineWhitespace(node.textContent);
    if (text.trim()) {
      blocks.push(text.trim());
    }
    return;
  }

  if (node.nodeType !== Node.ELEMENT_NODE || shouldSkipElement(node)) {
    return;
  }

  const tag = node.tagName.toLowerCase();

  switch (tag) {
    case "h1":
    case "h2":
    case "h3":
    case "h4":
    case "h5":
    case "h6": {
      const text = inlineMarkdown(node).trim();
      if (text) {
        blocks.push(`${"#".repeat(Number(tag[1]))} ${text}`);
      }
      return;
    }
    case "p": {
      const text = inlineMarkdown(node).trim();
      if (text) {
        blocks.push(text);
      }
      return;
    }
    case "pre": {
      const codeEl = node.querySelector("code") || node;
      const lang = detectCodeLanguage(codeEl);
      const code = codeEl.textContent.replace(/\n+$/, "");
      blocks.push(`\`\`\`${lang}\n${code}\n\`\`\``);
      return;
    }
    case "blockquote": {
      const innerBlocks = [];
      walkBlock(node, innerBlocks);
      const inner = innerBlocks.map((block) => block.trim()).filter(Boolean).join("\n\n");
      if (inner) {
        blocks.push(inner.split("\n").map((line) => (line ? `> ${line}` : ">")).join("\n"));
      }
      return;
    }
    case "ul":
    case "ol": {
      const listMarkdown = renderList(node, tag === "ol", 0);
      if (listMarkdown.trim()) {
        blocks.push(listMarkdown);
      }
      return;
    }
    case "table": {
      const tableMarkdown = renderTable(node);
      if (tableMarkdown.trim()) {
        blocks.push(tableMarkdown);
      }
      return;
    }
    case "hr":
      blocks.push("---");
      return;
    case "br":
      return;
    case "li": {
      const text = inlineMarkdown(node).trim();
      if (text) {
        blocks.push(`- ${text}`);
      }
      return;
    }
    default:
      walkBlock(node, blocks);
  }
}

function renderList(listEl, ordered, depth) {
  const indent = "  ".repeat(depth);
  const lines = [];
  let index = 0;

  for (const child of listEl.children) {
    if (child.tagName.toLowerCase() !== "li" || shouldSkipElement(child)) {
      continue;
    }

    index += 1;
    const marker = ordered ? `${index}.` : "-";
    let text = "";
    let nested = "";

    for (const grandchild of child.childNodes) {
      if (grandchild.nodeType === Node.ELEMENT_NODE && (grandchild.tagName === "UL" || grandchild.tagName === "OL")) {
        const nestedMarkdown = renderList(grandchild, grandchild.tagName === "OL", depth + 1);
        if (nestedMarkdown.trim()) {
          nested += `\n${nestedMarkdown}`;
        }
      } else {
        text += inlineMarkdownNode(grandchild);
      }
    }

    text = collapseInlineWhitespace(text).trim();
    lines.push(`${indent}${marker} ${text}${nested}`);
  }

  return lines.join("\n");
}

function renderTable(tableEl) {
  const rows = Array.from(tableEl.querySelectorAll("tr")).filter(isVisible);
  if (!rows.length) {
    return "";
  }

  const lines = [];
  rows.forEach((row, index) => {
    const cells = Array.from(row.children)
      .filter((cell) => cell.tagName === "TD" || cell.tagName === "TH")
      .map((cell) => inlineMarkdown(cell).trim().replace(/\|/g, "\\|") || " ");

    if (!cells.length) {
      return;
    }

    lines.push(`| ${cells.join(" | ")} |`);
    if (index === 0) {
      lines.push(`| ${cells.map(() => "---").join(" | ")} |`);
    }
  });

  return lines.join("\n");
}

function inlineMarkdown(node) {
  let out = "";
  for (const child of node.childNodes) {
    out += inlineMarkdownNode(child);
  }
  return collapseInlineWhitespace(out);
}

function inlineMarkdownNode(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent;
  }

  if (node.nodeType !== Node.ELEMENT_NODE || shouldSkipElement(node)) {
    return "";
  }

  const tag = node.tagName.toLowerCase();

  switch (tag) {
    case "br":
      return "\n";
    case "strong":
    case "b": {
      const inner = inlineMarkdown(node).trim();
      return inner ? `**${inner}**` : "";
    }
    case "em":
    case "i": {
      const inner = inlineMarkdown(node).trim();
      return inner ? `*${inner}*` : "";
    }
    case "code": {
      const inner = node.textContent.trim();
      return inner ? `\`${inner}\`` : "";
    }
    case "a": {
      const href = node.getAttribute("href") || "";
      if (node.querySelector(".ds-markdown-cite")) {
        return "";
      }
      const text = inlineMarkdown(node).trim();
      if (isReferenceLink(href) || isCitationLink(text, href)) {
        return "";
      }
      if (!href || href.startsWith("javascript:") || href.startsWith("#")) {
        return text;
      }
      return text ? `[${text}](${href})` : href;
    }
    case "img":
      return node.getAttribute("alt") || "";
    case "p":
    case "div": {
      const inner = inlineMarkdown(node);
      return inner ? `${inner}\n` : "";
    }
    default:
      return inlineMarkdown(node);
  }
}

function detectCodeLanguage(codeEl) {
  const className = String(codeEl.className || "");
  const match = className.match(/language-([\w+-]+)|lang-([\w+-]+)/);
  return match ? (match[1] || match[2]) : "";
}

function isCitationLink(text, href) {
  if (!text) {
    return false;
  }

  // ChatGPT/Gemini/Grok render web-search citations as inline chips whose
  // visible text is just the source's bare domain (e.g. "example.com").
  // These add noise to the markdown, so drop them entirely.
  const domainPattern = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+(\/\S*)?$/i;
  if (!domainPattern.test(text) || /\s/.test(text)) {
    return false;
  }

  if (!href) {
    return true;
  }

  try {
    const url = new URL(href, location.href);
    const host = url.hostname.replace(/^www\./, "");
    const textHost = text.split("/")[0].replace(/^www\./, "");
    return host === textHost || host.endsWith(`.${textHost}`) || textHost.endsWith(`.${host}`);
  } catch {
    return true;
  }
}

function isReferenceLink(href) {
  if (!href) {
    return false;
  }

  try {
    const url = new URL(href, location.href);
    return url.searchParams.get("utm_source") === "chatgpt.com";
  } catch {
    return /[?&]utm_source=chatgpt\.com\b/i.test(href);
  }
}

function collapseInlineWhitespace(text) {
  return text.replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n");
}

function shouldSkipElement(node) {
  const tag = node.tagName.toLowerCase();
  if (["script", "style", "svg", "button", "form", "input", "textarea", "select", "noscript"].includes(tag)) {
    return true;
  }
  if (node.matches?.(".pua-ref-renderer, .pua-ref-cite-tag, .toolcall-container, .segment-assistant-actions, .thinking-chain-container")) {
    return true;
  }
  if (normalizeComparableText(node.innerText || node.textContent || "") === "skip") {
    return true;
  }
  if (node.getAttribute("aria-hidden") === "true") {
    return true;
  }
  return !isVisible(node);
}

function sendResult(payload) {
  chrome.runtime.sendMessage({
    type: "MULTI_BOT_RESULT",
    payload
  });
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
