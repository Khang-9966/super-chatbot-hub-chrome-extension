const BOT_DEFINITIONS = {
  gpt: {
    label: "ChatGPT",
    urlPatterns: ["*://chatgpt.com/*", "*://chat.openai.com/*"],
    urlMatchers: [/^https:\/\/chatgpt\.com\//, /^https:\/\/chat\.openai\.com\//],
    fallbackUrl: "https://chatgpt.com/",
    newChatUrl: "https://chatgpt.com/",
    requiresVisibleTab: true
  },
  claude: {
    label: "Claude",
    urlPatterns: ["*://claude.ai/*"],
    urlMatchers: [/^https:\/\/claude\.ai\//],
    fallbackUrl: "https://claude.ai/",
    newChatUrl: "https://claude.ai/new",
    requiresVisibleTab: true
  },
  gemini: {
    label: "Gemini",
    urlPatterns: ["*://gemini.google.com/*"],
    urlMatchers: [/^https:\/\/gemini\.google\.com\//],
    fallbackUrl: "https://gemini.google.com/",
    newChatUrl: "https://gemini.google.com/app",
    requiresVisibleTab: true,
    requiresForegroundBeforeSubmit: true,
    foregroundSettleMs: 1600
  },
  grok: {
    label: "Grok",
    urlPatterns: ["*://grok.com/*", "*://x.com/i/grok*"],
    urlMatchers: [/^https:\/\/grok\.com\//, /^https:\/\/x\.com\/i\/grok/],
    fallbackUrl: "https://grok.com/",
    newChatUrl: "https://grok.com/",
    requiresVisibleTab: true
  },
  deepseek: {
    label: "DeepSeek",
    urlPatterns: ["*://chat.deepseek.com/*"],
    urlMatchers: [/^https:\/\/chat\.deepseek\.com\//],
    fallbackUrl: "https://chat.deepseek.com/",
    newChatUrl: "https://chat.deepseek.com/",
    requiresVisibleTab: true
  },
  kimi: {
    label: "Kimi",
    urlPatterns: ["*://www.kimi.com/*", "*://kimi.com/*"],
    urlMatchers: [/^https:\/\/www\.kimi\.com\//, /^https:\/\/kimi\.com\//],
    fallbackUrl: "https://www.kimi.com/",
    newChatUrl: "https://www.kimi.com/",
    requiresVisibleTab: true
  },
  perplexity: {
    label: "Perplexity",
    urlPatterns: ["*://perplexity.ai/*", "*://www.perplexity.ai/*"],
    urlMatchers: [/^https:\/\/perplexity\.ai\//, /^https:\/\/www\.perplexity\.ai\//],
    fallbackUrl: "https://perplexity.ai/",
    newChatUrl: "https://perplexity.ai/",
    requiresVisibleTab: true
  },
  qwen: {
    label: "Qwen",
    urlPatterns: ["*://qwen.ai/*", "*://chat.qwen.ai/*"],
    urlMatchers: [/^https:\/\/qwen\.ai\//, /^https:\/\/chat\.qwen\.ai\//],
    fallbackUrl: "https://chat.qwen.ai/",
    newChatUrl: "https://chat.qwen.ai/",
    requiresVisibleTab: true
  },
  zai: {
    label: "Z.ai",
    urlPatterns: ["*://z.ai/*", "*://chat.z.ai/*"],
    urlMatchers: [/^https:\/\/z\.ai\//, /^https:\/\/chat\.z\.ai\//],
    fallbackUrl: "https://z.ai/",
    newChatUrl: "https://z.ai/",
    requiresVisibleTab: true
  }
};

const DEFAULT_BOTS = Object.keys(BOT_DEFINITIONS);
const temporaryDispatchTabs = new Map();
const BOT_AGENT_VERSION = 3;
const TAB_ACTIVATION_DELAY_MS = 170;
const NEW_CHAT_FOREGROUND_SETTLE_MS = 330;
let lastForegroundActivationAt = 0;
let foregroundActivationChain = Promise.resolve();

chrome.runtime.onInstalled.addListener(() => {
  enableSidePanel();
});

chrome.runtime.onStartup.addListener(() => {
  enableSidePanel();
});

chrome.tabs.onActivated.addListener(() => {
  // Không gọi enableSidePanel() ở đây: setOptions() lặp lại mỗi lần đổi tab
  // sẽ reset/đóng side panel. Panel là global nên tự giữ nguyên khi chuyển tab.
  broadcastBotStatus();
});

chrome.tabs.onUpdated.addListener(() => {
  broadcastBotStatus();
});

chrome.tabs.onRemoved.addListener(() => {
  broadcastBotStatus();
});

chrome.action.onClicked.addListener((tab) => {
  enableSidePanel();
  chrome.sidePanel
    .open({ windowId: tab.windowId })
    .catch(() => undefined);
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "MULTI_BOT_SUBMIT") {
    handleSubmit(message.payload)
      .then(sendResponse)
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  if (message?.type === "MULTI_BOT_GET_STATUS") {
    getBotStatuses()
      .then((statuses) => sendResponse({ ok: true, statuses }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  if (message?.type === "MULTI_BOT_NEW_CHAT") {
    handleNewChat(message.payload)
      .then((results) => sendResponse({ ok: true, results }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  if (message?.type === "MULTI_BOT_ACTIVATE_TAB") {
    activateTabById(message.payload?.tabId)
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  if (message?.type === "MULTI_BOT_ACTIVATE_SENDER_TAB") {
    activateSenderTab(sender)
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  if (message?.type === "MULTI_BOT_RESULT") {
    closeTemporaryDispatchTab(message.payload);
    chrome.runtime.sendMessage(message).catch(() => undefined);
  }

  return false;
});

async function handleSubmit(payload) {
  const prompt = payload?.prompt?.trim();
  const requestedBots = payload?.bots?.length ? payload.bots : DEFAULT_BOTS;
  const bots = requestedBots.filter((botId) => BOT_DEFINITIONS[botId]);
  const meta = payload?.meta || {};
  const targetTabIds = payload?.targetTabIds || {};
  const temporaryTabBots = new Set(payload?.temporaryTabBots || []);

  if (!prompt) {
    throw new Error("Prompt is empty.");
  }

  if (!bots.length) {
    throw new Error("No supported bot tags found.");
  }

  const jobId = crypto.randomUUID();
  const dispatches = await dispatchBotsInPriorityOrder({
    bots,
    prompt,
    jobId,
    meta,
    targetTabIds,
    temporaryTabBots
  });

  return { ok: true, jobId, dispatches };
}

async function dispatchBotsInPriorityOrder({ bots, prompt, jobId, meta, targetTabIds, temporaryTabBots }) {
  const dispatches = new Array(bots.length);
  const priorityEntries = bots
    .map((botId, index) => ({ botId, index }))
    .filter(({ botId }) => BOT_DEFINITIONS[botId]?.requiresForegroundBeforeSubmit);
  const normalEntries = bots
    .map((botId, index) => ({ botId, index }))
    .filter(({ botId }) => !BOT_DEFINITIONS[botId]?.requiresForegroundBeforeSubmit);
  const runDispatch = ({ botId, index }) => dispatchToBot({
    botId,
    prompt,
    jobId,
    meta,
    targetTabId: targetTabIds[botId],
    useTemporaryTab: temporaryTabBots.has(botId)
  }).then((dispatch) => {
    dispatches[index] = dispatch;
  });

  const priorityDispatches = priorityEntries.map(runDispatch);
  const normalDispatches = normalEntries.map(runDispatch);
  await Promise.all([...priorityDispatches, ...normalDispatches]);
  return dispatches;
}

async function handleNewChat(payload) {
  const requestedBots = payload?.bots?.length ? payload.bots : DEFAULT_BOTS;
  const bots = requestedBots.filter((botId) => BOT_DEFINITIONS[botId]);

  if (!bots.length) {
    throw new Error("No supported bot selected.");
  }

  const results = await Promise.all(bots.map((botId) => openNewChat(botId)));

  for (const result of results) {
    if (result.status === "opened" && Number.isInteger(result.tabId)) {
      await activateTabById(result.tabId);
      await waitForTabReady(result.tabId);
      await activateTabById(result.tabId);
      await delay(NEW_CHAT_FOREGROUND_SETTLE_MS);
    }
  }

  return results;
}

async function openNewChat(botId) {
  const definition = BOT_DEFINITIONS[botId];
  const tab = await findBotTab(definition);

  if (!tab) {
    return {
      botId,
      label: definition.label,
      status: "missing_tab",
      message: `Open and sign in to ${definition.label}: ${definition.fallbackUrl}`
    };
  }

  try {
    await chrome.tabs.update(tab.id, { url: definition.newChatUrl });

    return {
      botId,
      label: definition.label,
      status: "opened",
      tabId: tab.id
    };
  } catch (error) {
    return {
      botId,
      label: definition.label,
      status: "failed",
      message: error.message
    };
  }
}

async function dispatchToBot({ botId, prompt, jobId, meta, targetTabId, useTemporaryTab = false }) {
  const definition = BOT_DEFINITIONS[botId];
  const tab = useTemporaryTab
    ? await createTemporaryBotTab(definition)
    : await findBotTab(definition, { preferredTabId: targetTabId });

  if (!tab) {
    return {
      botId,
      label: definition.label,
      status: "missing_tab",
      message: `Open and sign in to ${definition.label}: ${definition.fallbackUrl}`
    };
  }

  try {
    if (definition.requiresVisibleTab) {
      await activateTabById(tab.id);
      await delay(definition.foregroundSettleMs || 700);
    }

    await ensureBotAgent(tab.id);

    await chrome.tabs.sendMessage(tab.id, {
      type: "BOT_AGENT_SUBMIT_V2",
      payload: {
        botId,
        label: definition.label,
        prompt,
        jobId,
        meta
      }
    });

    if (useTemporaryTab) {
      temporaryDispatchTabs.set(resultKey(jobId, botId), tab.id);
    }

    return {
      botId,
      label: definition.label,
      status: "sent",
      tabId: tab.id,
      temporaryTab: useTemporaryTab,
      needsForeground: Boolean(definition.requiresVisibleTab)
    };
  } catch (error) {
    return {
      botId,
      label: definition.label,
      status: "failed",
      message: error.message
    };
  }
}

function closeTemporaryDispatchTab(result) {
  if (!result || !["complete", "error"].includes(result.status)) {
    return;
  }

  const key = resultKey(result.jobId, result.botId);
  const tabId = temporaryDispatchTabs.get(key);
  if (!Number.isInteger(tabId)) {
    return;
  }

  temporaryDispatchTabs.delete(key);
  chrome.tabs.remove(tabId).catch(() => undefined);
}

function resultKey(jobId, botId) {
  return `${jobId}:${botId}`;
}

async function createTemporaryBotTab(definition) {
  const tab = await chrome.tabs.create({
    url: definition.newChatUrl || definition.fallbackUrl,
    active: false
  });

  await waitForTabReady(tab.id);
  await delay(700);
  return chrome.tabs.get(tab.id);
}

async function activateTabById(tabId) {
  if (!Number.isInteger(tabId)) {
    throw new Error("Invalid tab id.");
  }

  const tab = await chrome.tabs.get(tabId);

  if (Number.isInteger(tab.windowId)) {
    await chrome.windows.update(tab.windowId, { focused: true }).catch(() => undefined);
  }

  if (!tab.active) {
    await chrome.tabs.update(tab.id, { active: true });
  }

  await delay(TAB_ACTIVATION_DELAY_MS);
}

async function activateSenderTab(sender) {
  const tabId = sender?.tab?.id;
  if (!Number.isInteger(tabId)) {
    throw new Error("Sender tab is unavailable.");
  }

  foregroundActivationChain = foregroundActivationChain
    .catch(() => undefined)
    .then(async () => {
      const elapsed = Date.now() - lastForegroundActivationAt;
      if (elapsed < 2000) {
        await delay(2000 - elapsed);
      }
      await activateTabById(tabId);
      lastForegroundActivationAt = Date.now();
    });

  return foregroundActivationChain;
}

async function findBotTab(definition, options = {}) {
  if (Number.isInteger(options.preferredTabId)) {
    try {
      const preferred = await chrome.tabs.get(options.preferredTabId);
      if (
        preferred?.url
        && !preferred.discarded
        && definition.urlMatchers.some((matcher) => matcher.test(preferred.url))
      ) {
        return preferred;
      }
    } catch {
      // Preferred tab was closed or is no longer accessible.
    }
  }

  const tabs = await chrome.tabs.query({});
  const candidates = tabs.filter((tab) => {
    if (!tab.url || tab.discarded) {
      return false;
    }

    return definition.urlMatchers.some((matcher) => matcher.test(tab.url));
  });

  if (!candidates.length) {
    return null;
  }

  return candidates.find((tab) => tab.active) || candidates[0];
}

function waitForTabReady(tabId, timeoutMs = 45_000) {
  return new Promise((resolve, reject) => {
    let timeoutId;

    const cleanup = () => {
      clearTimeout(timeoutId);
      chrome.tabs.onUpdated.removeListener(onUpdated);
      chrome.tabs.onRemoved.removeListener(onRemoved);
    };

    const finish = () => {
      cleanup();
      resolve();
    };

    const onUpdated = (updatedTabId, changeInfo) => {
      if (updatedTabId === tabId && changeInfo.status === "complete") {
        finish();
      }
    };

    const onRemoved = (removedTabId) => {
      if (removedTabId === tabId) {
        cleanup();
        reject(new Error("Temporary bot tab was closed before loading."));
      }
    };

    chrome.tabs.onUpdated.addListener(onUpdated);
    chrome.tabs.onRemoved.addListener(onRemoved);
    timeoutId = setTimeout(() => {
      cleanup();
      reject(new Error("Timed out waiting for temporary bot tab."));
    }, timeoutMs);

    chrome.tabs.get(tabId)
      .then((tab) => {
        if (tab.status === "complete") {
          finish();
        }
      })
      .catch((error) => {
        cleanup();
        reject(error);
      });
  });
}

async function getBotStatuses() {
  const entries = await Promise.all(
    Object.entries(BOT_DEFINITIONS).map(async ([botId, definition]) => {
      const tab = await findBotTab(definition);
      return [
        botId,
        {
          botId,
          label: definition.label,
          isOpen: Boolean(tab),
          tabId: tab?.id,
          url: tab?.url || null
        }
      ];
    })
  );

  return Object.fromEntries(entries);
}

async function broadcastBotStatus() {
  try {
    const statuses = await getBotStatuses();
    await chrome.runtime.sendMessage({
      type: "MULTI_BOT_STATUS",
      payload: { statuses }
    });
  } catch {
    // Side panel may be closed. Status will refresh when it opens.
  }
}

function enableSidePanel() {
  // Cấu hình side panel ở chế độ global (không truyền tabId) để nó dùng chung
  // cho mọi tab và không bị đóng khi người dùng chuyển tab.
  chrome.sidePanel
    .setOptions({
      path: "src/sidepanel/sidepanel.html",
      enabled: true
    })
    .catch(() => undefined);

  // Cho phép mở panel khi click icon extension; đây cũng là cách Chrome giữ
  // panel mở liên tục cho cả cửa sổ thay vì gắn vào một tab cụ thể.
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch(() => undefined);
}

async function ensureBotAgent(tabId) {
  try {
    const response = await chrome.tabs.sendMessage(tabId, { type: "BOT_AGENT_PING_V2" });
    if (response?.ok && response.version === BOT_AGENT_VERSION) {
      return;
    }
  } catch {
    // Missing receiver is expected for tabs opened before extension load.
  }

  await chrome.scripting.executeScript({
    target: { tabId },
    files: ["src/content/botAgent.js"]
  });
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
