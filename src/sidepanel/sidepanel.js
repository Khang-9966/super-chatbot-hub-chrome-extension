const SUPPORTED_BOTS = new Set([
  "gpt",
  "claude",
  "gemini",
  "grok",
  "deepseek",
  "kimi",
  "perplexity",
  "qwen",
  "zai"
]);
const BOT_META = {
  gpt: { label: "ChatGPT", initial: "AI", color: "#10a37f" },
  claude: { label: "Claude", initial: "Cl", color: "#d97757" },
  gemini: { label: "Gemini", initial: "G", color: "#4285f4" },
  grok: { label: "Grok", initial: "X", color: "#111827" },
  deepseek: { label: "DeepSeek", initial: "Ds", color: "#4d6bff" },
  kimi: { label: "Kimi", initial: "Ki", color: "#111827" },
  perplexity: { label: "Perplexity", initial: "P", color: "#20b8cd" },
  qwen: { label: "Qwen", initial: "Q", color: "#7c3aed" },
  zai: { label: "Z.ai", initial: "Z", color: "#0f766e" }
};
const BOT_LABELS = Object.fromEntries(
  Object.entries(BOT_META).map(([id, meta]) => [id, meta.label])
);
const LABEL_META = Object.fromEntries(
  Object.values(BOT_META).map((meta) => [meta.label, meta])
);

const form = document.querySelector("#chatForm");
const app = document.querySelector(".app");
const input = document.querySelector("#promptInput");
const sendButton = document.querySelector("#sendButton");
const messages = document.querySelector("#messages");
const botStatus = document.querySelector("#botStatus");
const template = document.querySelector("#messageTemplate");
const newConversationButton = document.querySelector("#newConversationButton");
const conversationList = document.querySelector("#conversationList");
const modePanel = document.querySelector(".modePanel");
const modeButtons = Array.from(document.querySelectorAll("[data-mode]"));
const leadSelect = document.querySelector("#leadSelect");
const emptyState = document.querySelector("#emptyState");

function avatarFor(label, status) {
  if (status === "user") {
    return { initial: "Me", color: "#111827" };
  }
  if (status === "error" && !LABEL_META[label]) {
    return { initial: "!", color: "#ef4444" };
  }
  if (status === "step") {
    return { initial: "S", color: "#0068ff" };
  }
  const meta = LABEL_META[label];
  if (meta) {
    return { initial: meta.initial, color: meta.color };
  }
  return { initial: (label || "?").slice(0, 2), color: "#6b7280" };
}

function updateEmptyState() {
  emptyState.hidden = messageHistory.length > 0;
}

const pendingCards = new Map();
const completedKeys = new Set();
const foregroundQueue = [];
const foregroundDoneKeys = new Set();
let activeUserMessage = null;
let activeForegroundKey = null;
let activeForegroundTimer = null;
const STREAM_TOKENS_PER_SECOND = 100;
const STREAM_FRAME_MS = 50;
const RESPONSE_TOKEN_LIMIT = 500;
const CONVERSATIONS_KEY = "superChatbot.conversations.v1";
const ACTIVE_CONVERSATION_KEY = "superChatbot.activeConversationId";
const LEGACY_MESSAGES_KEY = "multiBotChat.messages";
const MODE_KEY = "superChatbot.mode";
const DEFAULT_MODE = "lead";
const LEAD_BOT_KEY = "superChatbot.leadBot";
let conversations = loadConversations();
let activeConversation = getInitialConversation();
let messageHistory = activeConversation.messages;
let currentMode = DEFAULT_MODE;
let leadBot = localStorage.getItem(LEAD_BOT_KEY) || "gpt";
let latestBotStatuses = {};
const resultWaiters = new Map();
let activeStepRail = null;
let activeStepLogTexts = [];
let activeStepRailDone = false;

restoreMessages();
renderConversationList();
renderModeControls();
renderBotStatuses({});
refreshBotStatuses();
setInterval(refreshBotStatuses, 3_000);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await submitPrompt();
});

input.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.shiftKey || event.isComposing) {
    return;
  }

  event.preventDefault();
  form.requestSubmit();
});

input.addEventListener("input", autoGrow);
autoGrow();

modeButtons.forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

leadSelect.addEventListener("change", () => {
  leadBot = leadSelect.value;
  localStorage.setItem(LEAD_BOT_KEY, leadBot);
});

newConversationButton.addEventListener("click", () => {
  createConversation();
});

botStatus.addEventListener("click", (event) => {
  const button = event.target.closest("[data-new-chat-bot]");
  if (!button || button.disabled) {
    return;
  }

  requestNewChat([button.dataset.newChatBot]);
});

messages.addEventListener("click", async (event) => {
  const toggle = event.target.closest(".intermediateToggle");
  if (toggle) {
    const node = toggle.closest(".message.intermediate");
    if (!node) {
      return;
    }

    const expanded = node.classList.toggle("expanded");
    toggle.textContent = expanded ? "Thu gọn" : "Xem thêm";
    toggle.setAttribute("aria-expanded", String(expanded));
    return;
  }

  const button = event.target.closest(".messageCopyButton");
  if (!button) {
    return;
  }

  const node = button.closest(".message");
  if (!node) {
    return;
  }

  await copyMessageWithFormat(node, button);
});

function autoGrow() {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
}

async function submitPrompt() {
  if (sendButton.disabled) {
    return;
  }

  const rawInput = input.value.trim();
  const parsed = parsePrompt(rawInput);

  if (!parsed.prompt) {
    addMessage({ label: "System", status: "error", text: "Nhập câu hỏi trước khi gửi." });
    return;
  }

  sendButton.disabled = true;
  resetStepRail();
  activeUserMessage = addMessage({ label: "You", status: "user", text: rawInput });
  updateThinkingState();
  input.value = "";

  try {
    if (currentMode === "lead") {
      await runLeadMode(parsed.prompt);
    } else {
      await sendBotRequest({
        bots: parsed.bots,
        prompt: parsed.prompt,
        meta: { display: true, phase: "peer" },
        display: true
      });
    }
  } catch (error) {
    addMessage({ label: "System", status: "error", text: error.message });
  } finally {
    sendButton.disabled = false;
    updateThinkingState();
    input.focus();
  }
}

chrome.runtime.onMessage.addListener((message) => {
  if (message?.type === "MULTI_BOT_STATUS") {
    latestBotStatuses = message.payload?.statuses || {};
    renderBotStatuses(latestBotStatuses);
    return;
  }

  if (message?.type !== "MULTI_BOT_RESULT") {
    return;
  }

  const result = message.payload;
  const key = resultKey(result.jobId, result.botId);
  const display = result.meta?.display !== false;

  if (result.status === "submitted") {
    if (completedKeys.has(key)) {
      return;
    }

    if (!display) {
      return;
    }

    const existing = pendingCards.get(key);
    if (existing) {
      updateMessage(existing, {
        label: result.label,
        status: "pending",
        text: "Đã gửi, đang chờ phản hồi..."
      });
      updateThinkingState();
      return;
    }

    const card = addMessage({
      label: result.label,
      status: "pending",
      text: "Đã gửi, đang chờ phản hồi..."
    });
    pendingCards.set(key, card);
    updateThinkingState();
    return;
  }

  if (result.status === "complete") {
    if (completedKeys.has(key)) {
      return;
    }

    if (display) {
      if (result.meta?.phase === "lead_synthesis") {
        completeStepRail();
      }
      streamBotMessage(key, {
        label: result.label,
        status: "complete",
        text: result.answer || "(Không có nội dung phản hồi.)"
      });
    }
    completedKeys.add(key);
    markForegroundDone(key);
    resolveBotResult(key, result);
    return;
  }

  if (result.status === "error") {
    if (display) {
      if (result.meta?.phase === "lead_synthesis") {
        completeStepRail();
      }
      upsertBotMessage(key, {
        label: result.label,
        status: "error",
        text: result.error || "Bot automation failed."
      });
    }
    markForegroundDone(key);
    resolveBotResult(key, result);
  }
});

function parsePrompt(rawInput) {
  const tags = Array.from(rawInput.matchAll(/(^|\s)@([a-zA-Z]+)/g)).map((match) => match[2].toLowerCase());
  const hasAll = tags.includes("all");
  const bots = hasAll
    ? Array.from(SUPPORTED_BOTS)
    : tags.filter((tag, index, allTags) => SUPPORTED_BOTS.has(tag) && allTags.indexOf(tag) === index);
  const prompt = rawInput.replace(/(^|\s)@[a-zA-Z]+/g, " ").replace(/\s+/g, " ").trim();

  return {
    bots: bots.length ? bots : Array.from(SUPPORTED_BOTS),
    prompt
  };
}

async function refreshBotStatuses() {
  try {
    const response = await chrome.runtime.sendMessage({ type: "MULTI_BOT_GET_STATUS" });
    if (response?.ok) {
      latestBotStatuses = response.statuses;
      renderBotStatuses(latestBotStatuses);
      return latestBotStatuses;
    }
  } catch {
    latestBotStatuses = {};
    renderBotStatuses({});
  }
  return latestBotStatuses;
}

function renderModeControls() {
  modePanel.classList.toggle("peer", currentMode === "peer");
  modeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === currentMode);
  });
  leadSelect.value = leadBot;
}

function setMode(mode) {
  currentMode = DEFAULT_MODE;
  localStorage.setItem(MODE_KEY, currentMode);
  renderModeControls();
}

async function sendBotRequest({ bots, prompt, meta, display, targetTabIds, temporaryTabBots }) {
  const response = await chrome.runtime.sendMessage({
    type: "MULTI_BOT_SUBMIT",
    payload: {
      bots,
      prompt,
      meta,
      targetTabIds,
      temporaryTabBots
    }
  });

  if (!response?.ok) {
    throw new Error(response?.error || "Failed to submit prompt.");
  }

  for (const dispatch of response.dispatches) {
    handleDispatch(response.jobId, dispatch, { display });
  }

  return response;
}

async function sendAndWaitForBots({
  bots,
  prompt,
  meta,
  display = false,
  timeoutMs = 240_000,
  onResult,
  targetTabIds,
  temporaryTabBots
}) {
  const response = await sendBotRequest({ bots, prompt, meta, display, targetTabIds, temporaryTabBots });
  const waits = response.dispatches.map((dispatch) => {
    const key = resultKey(response.jobId, dispatch.botId);
    const handleResult = (result) => {
      onResult?.({
        botId: dispatch.botId,
        label: dispatch.label || BOT_LABELS[dispatch.botId] || dispatch.botId,
        result
      });
      return result;
    };

    if (dispatch.status !== "sent") {
      return Promise.resolve(handleResult({
        botId: dispatch.botId,
        label: dispatch.label,
        status: "error",
        error: dispatch.message || "Không gửi được prompt."
      }));
    }

    return waitForBotResult(key, timeoutMs).then(handleResult);
  });

  return Promise.all(waits);
}

function waitForBotResult(key, timeoutMs) {
  return new Promise((resolve) => {
    const timeoutId = setTimeout(() => {
      resultWaiters.delete(key);
      updateThinkingState();
      resolve({
        status: "error",
        error: "Hết thời gian chờ kết quả."
      });
    }, timeoutMs);

    resultWaiters.set(key, (result) => {
      clearTimeout(timeoutId);
      resultWaiters.delete(key);
      updateThinkingState();
      resolve(result);
    });
    updateThinkingState();
  });
}

function resolveBotResult(key, result) {
  const resolve = resultWaiters.get(key);
  if (resolve) {
    resolve(result);
  }
}

async function runLeadMode(userPrompt) {
  await refreshBotStatuses();
  const leader = chooseLeadBot();
  const availableBots = getAvailableBots();

  if (!leader) {
    throw new Error("Không có chatbot nhóm trưởng đang mở.");
  }

  const leaderTabId = latestBotStatuses[leader]?.tabId;
  const planningResults = await sendAndWaitForBots({
    bots: [leader],
    prompt: buildLeadPlanningPrompt(userPrompt, leader, availableBots, shouldUseCompactLeadPlanningPrompt()),
    meta: { display: false, phase: "lead_plan" },
    display: false,
    timeoutMs: 240_000
  });
  const decision = parseLeadDecision(planningResults[0]?.answer, leader, availableBots);
  if (decision.type === "direct") {
    streamStandaloneMessage({
      label: BOT_LABELS[leader] || leader,
      status: "complete",
      text: decision.answer
    });
    return;
  }

  const plan = decision.plan;
  addStepLog(`Nhóm trưởng: ${BOT_LABELS[leader] || leader}. Đã chọn bot cần gọi.`);
  addStepLog(`Kế hoạch: ${formatLeadPlan(plan, leader)}.`);
  const workerBots = plan.bots.filter((botId) => availableBots.includes(botId));
  const usesTemporaryLeaderWorker = workerBots.includes(leader);
  if (workerBots.length) {
    addStepLog(`Đang gọi song song: ${workerBots.map((botId) => BOT_LABELS[botId] || botId).join(", ")}.`);
    if (usesTemporaryLeaderWorker) {
      addStepLog(`${BOT_LABELS[leader] || leader} đang là nhóm trưởng nên sẽ mở tab mới để hỏi phụ.`);
    }
  } else {
    addStepLog("Nhóm trưởng tự trả lời, không gọi bot phụ.");
  }
  const workerResults = workerBots.length
    ? await runWorkerBotsInParallel({ workerBots, plan, userPrompt, leader })
    : [];

  addStepLog(`Đang gửi dữ liệu về ${BOT_LABELS[leader] || leader} để tổng hợp câu trả lời cuối.`);
  await sendBotRequest({
    bots: [leader],
    prompt: buildLeadSynthesisPrompt(userPrompt, plan, workerResults, leader),
    meta: { display: true, phase: "lead_synthesis", leadBot: leader },
    display: true,
    targetTabIds: Number.isInteger(leaderTabId) ? { [leader]: leaderTabId } : undefined
  });
}

async function runWorkerBotsInParallel({ workerBots, plan, userPrompt, leader }) {
  const workerJobs = workerBots.map(async (botId) => {
    const role = sanitizeComparisonRole(plan.questions?.[botId]);
    const prompt = buildWorkerPrompt({ botId, role, userPrompt });
    const [result] = await sendAndWaitForBots({
      bots: [botId],
      prompt,
      meta: { display: false, phase: "worker", leadBot: leader },
      display: false,
      timeoutMs: 240_000,
      onResult: addWorkerIntermediateResult,
      temporaryTabBots: botId === leader ? [leader] : undefined
    });

    return {
      botId,
      label: BOT_LABELS[botId] || botId,
      question: userPrompt,
      role,
      result
    };
  });

  return Promise.all(workerJobs);
}

function addWorkerIntermediateResult({ botId, label, result }) {
  addStepLog(formatWorkerResultLog({ label, result }));
  addIntermediateResult({
    botId,
    label,
    result
  });
}

function addStepLog(text) {
  if (!activeStepRail || !activeStepRail.isConnected) {
    activeStepLogTexts = [];
    activeStepRail = addMessage({ label: "super-chatbot", status: "step", text: "" });
    activeStepRail.classList.add("stepRailMessage");
    activeStepRailDone = false;
  }

  activeStepLogTexts.push(text);
  renderStepRail();
  persistMessagePayload(activeStepRail, {
    label: "super-chatbot",
    status: "step",
    text: activeStepLogTexts.join("\n")
  });
}

function renderStepRail() {
  const body = activeStepRail.querySelector(".message__body");
  const messageText = activeStepRail.querySelector(".messageText");
  let rail = activeStepRail.querySelector(".stepRail");

  if (!rail) {
    rail = document.createElement("div");
    rail.className = "stepRail";
    body.append(rail);
  }

  messageText.hidden = true;
  rail.replaceChildren(
    ...activeStepLogTexts.map((text, index) => {
      const chip = document.createElement("span");
      const kind = getStepLogKind(text);
      chip.className = `stepChip ${kind} ${!activeStepRailDone && index === activeStepLogTexts.length - 1 ? "current" : "done"}`;
      chip.title = text;

      const number = document.createElement("span");
      number.className = "stepChip__number";
      number.textContent = String(index + 1);

      const label = document.createElement("span");
      label.className = "stepChip__text";
      label.textContent = text;

      chip.append(number, label);
      return chip;
    })
  );
  rail.scrollLeft = rail.scrollWidth;
  messages.scrollTop = messages.scrollHeight;
}

function resetStepRail() {
  activeStepRail = null;
  activeStepLogTexts = [];
  activeStepRailDone = false;
}

function completeStepRail() {
  if (!activeStepRail) {
    return;
  }

  activeStepRailDone = true;
  activeStepRail.classList.add("done");
  renderStepRail();
}

function getStepLogKind(text) {
  if (text.startsWith("Kế hoạch:")) {
    return "plan";
  }
  if (text.startsWith("Nhóm trưởng:")) {
    return "leader";
  }
  if (text.startsWith("Đang gọi")) {
    return "calling";
  }
  if (text.startsWith("Đã nhận")) {
    return "received";
  }
  if (text.startsWith("Đang gửi")) {
    return "synthesis";
  }
  return "info";
}

function formatLeadPlan(plan, leader) {
  const bots = plan.bots;
  if (!bots.length) {
    return `không cần bot phụ${plan.reason ? ` - ${plan.reason}` : ""}`;
  }
  return `gọi ${bots.map((botId) => {
    const label = BOT_LABELS[botId] || botId;
    return botId === leader ? `${label} (tab mới)` : label;
  }).join(", ")}${plan.reason ? ` - ${plan.reason}` : ""}`;
}

function formatWorkerResultLog({ label, result }) {
  if (result.status === "complete") {
    return `Đã nhận kết quả từ ${label}.`;
  }
  return `${label} lỗi: ${result.error || "không có kết quả"}.`;
}

function addIntermediateResult({ label, result }) {
  const isComplete = result.status === "complete";
  addMessage({
    label,
    status: isComplete ? "intermediate" : "error",
    text: isComplete ? result.answer : result.error || "Không có kết quả."
  });
}

function buildWorkerPrompt({ botId, role, userPrompt }) {
  const label = BOT_LABELS[botId] || botId;
  const hasDistinctRole = !isSamePromptText(role, userPrompt);
  const taskSection = hasDistinctRole
    ? `
Mô tả task/query rewrite cho ${label}:
${role}
`
    : "";
  const answerInstruction = hasDistinctRole
    ? "Hãy trả lời theo mô tả task ở trên, bám sát câu hỏi gốc."
    : "Hãy trả lời trực tiếp câu hỏi gốc ở trên.";
  const ambiguityInstruction = hasDistinctRole
    ? " Nếu câu hỏi gốc mơ hồ kiểu \"tại sao lại vậy\", hãy hiểu task là tìm nguyên nhân của sự kiện/vấn đề được nêu trong mô tả task."
    : "";

  return `Bạn là một chatbot độc lập trong nhóm so sánh kết quả.

Câu hỏi gốc của người dùng:
${userPrompt}
${taskSection}
${answerInstruction}${ambiguityInstruction} Nếu có khả năng search/web, hãy search để đảm bảo thông tin chính xác và đáng tin cậy hơn. Không cần tổng hợp ý kiến chatbot khác.
Giữ câu trả lời ngắn gọn, đúng trọng tâm, tối đa ${RESPONSE_TOKEN_LIMIT} tokens. Không thêm ý dư thừa.`;
}

function sanitizeComparisonRole(role) {
  return (role || "Trả lời câu hỏi gốc theo góc nhìn độc lập để đối chiếu kết quả.")
    .replace(/\btrả lời\s+tối đa\s+\d+\s*tokens?\.?/gi, "")
    .replace(/\btối đa\s+\d+\s*tokens?\.?/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim() || "trả lời cùng câu hỏi gốc để đối chiếu";
}

function isSamePromptText(left, right) {
  return normalizePromptComparableText(left) === normalizePromptComparableText(right);
}

function normalizePromptComparableText(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[“”]/g, "\"")
    .replace(/[‘’]/g, "'")
    .trim();
}

function chooseLeadBot() {
  if (latestBotStatuses[leadBot]?.isOpen) {
    return leadBot;
  }

  return Array.from(SUPPORTED_BOTS).find((botId) => latestBotStatuses[botId]?.isOpen) || null;
}

function getAvailableBots() {
  return Array.from(SUPPORTED_BOTS).filter((botId) => latestBotStatuses[botId]?.isOpen);
}

function shouldUseCompactLeadPlanningPrompt() {
  return messageHistory.filter((message) => message.label === "You").length > 1;
}

function buildLeadPlanningPrompt(userPrompt, leader, availableBots, compact = false) {
  const botList = availableBots.map((botId) => `${botId}: ${BOT_LABELS[botId] || botId}`).join("\n");

  if (compact) {
    return `Tiếp tục vai trò nhóm trưởng. Dùng luật điều phối đã biết.

User: ${userPrompt}
Available: ${botList}

Nếu tự trả lời được: trả lời thẳng, không JSON, tối đa ${RESPONSE_TOKEN_LIMIT} tokens.
Ưu tiên khách quan: nếu không quá đơn giản, gọi thêm bot đối chiếu.
Trong questions, mặc định gửi cùng 1 câu hỏi cho tất cả bot. Chỉ chia task khác nhau khi user nói rõ.
Nếu cần gọi bot: chỉ JSON {"bots":["gpt","claude"],"questions":{"gpt":"câu hỏi","claude":"câu hỏi"},"reason":"..."}.`;
  }

  return `Bạn là nhóm trưởng điều phối nhiều chatbot.

Câu hỏi: ${userPrompt}
Available: ${botList}

Nhiệm vụ:
- Tự trả lời khi câu rất đơn giản: chào hỏi, dịch/tóm tắt ngắn, câu không cần kiểm chứng.
- Xuất JSON khi câu có ý kiến, lời khuyên, đánh giá, kiến thức có thể sai, hoặc cần khách quan.
- Khi có từ 2 bot available và câu không quá đơn giản: gọi ít nhất 2 bot.
- Thường chọn 2 bot; chọn 3 khi cần nhiều góc nhìn. Không gọi tất cả.
- Trong questions, mặc định gửi cùng 1 câu hỏi cho tất cả bot — mục đích so sánh. Nếu câu mơ hồ (thiếu chủ ngữ, đối tượng, ngữ cảnh), rewrite thành câu đầy đủ trước khi gửi. Chỉ chia task khác nhau khi user nói rõ kiểu "hỏi bot A làm X, bot B làm Y".
- Nếu tự trả lời: ngắn gọn, tối đa ${RESPONSE_TOKEN_LIMIT} tokens.

Router:
- claude: code/debug/refactor, tài liệu kỹ thuật, toán/logic nhiều bước, viết học thuật.
- grok: realtime mạng xã hội, trend/drama, X/Twitter, thể thao live, crypto, meme.
- gemini: realtime chính thống, luật/chính sách/VN, fact-check, entity VN, sức khoẻ/y tế.
- gpt: chat thường, mơ hồ/fallback, dịch/viết lại/email, brainstorm, ELI5, roleplay.
- deepseek: code/reasoning/toán/logic, kiểm chứng lời giải kỹ thuật.
- kimi: long-context, tóm tắt tài liệu dài, tiếng Trung.
- perplexity: web search/citation, fact-check nhanh, câu hỏi thời sự.
- qwen: tiếng Trung, code, multimodal, đối chiếu model Trung Quốc.
- zai: reasoning/code, tiếng Trung, agentic task.

Nếu cần gọi bot, chỉ trả về JSON hợp lệ, không markdown:
{"bots":["gpt","gemini"],"questions":{"gpt":"câu hỏi","gemini":"câu hỏi"},"reason":"lý do ngắn"}`;
}

function parseLeadDecision(answer, leader, availableBots) {
  if (!answer) {
    return {
      type: "plan",
      plan: getFallbackLeadPlan(leader)
    };
  }

  try {
    return {
      type: "plan",
      plan: parseLeadPlan(answer, leader, availableBots)
    };
  } catch {
    return {
      type: "direct",
      answer: answer.trim()
    };
  }
}

function getFallbackLeadPlan(leader) {
  return {
    bots: [leader],
    questions: {},
    reason: "Fallback vì không parse được plan."
  };
}

function parseLeadPlan(answer, leader, availableBots) {
  const fallback = {
    bots: [leader],
    questions: {},
    reason: "Fallback vì không parse được plan."
  };

  const jsonText = extractJsonObject(answer);
  const parsed = JSON.parse(jsonText);
  const bots = Array.isArray(parsed.bots)
    ? parsed.bots.filter((botId) => SUPPORTED_BOTS.has(botId) && availableBots.includes(botId))
    : [];

  if (!bots.length) {
    return fallback;
  }

  return {
    bots,
    questions: parsed.questions && typeof parsed.questions === "object" ? parsed.questions : {},
    reason: parsed.reason || ""
  };
}

function extractJsonObject(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("No JSON object.");
  }
  return text.slice(start, end + 1);
}

function buildLeadSynthesisPrompt(userPrompt, plan, workerResults, leader) {
  const workerText = workerResults.length
    ? workerResults.map(({ botId, label, question, role, result }) => {
      const answer = result.status === "complete"
        ? result.answer
        : `Lỗi: ${result.error || "không có kết quả"}`;
      return `## ${label} (${botId})
Mô tả task/query rewrite: ${role || "Trả lời câu hỏi gốc theo góc nhìn độc lập"}
Câu hỏi gốc: ${question}
Trả lời:
${answer}`;
    }).join("\n\n")
    : "Không gọi chatbot phụ. Hãy tự trả lời bằng năng lực của bạn.";

  return `Bạn là nhóm trưởng ${BOT_LABELS[leader] || leader}. Hãy tổng hợp câu trả lời cuối cùng cho người dùng.

Câu hỏi gốc:
${userPrompt}

Kế hoạch điều phối:
${JSON.stringify(plan, null, 2)}

Kết quả từ chatbot phụ:
${workerText}

Yêu cầu:
- Trả lời trực tiếp cho người dùng, không nhắc JSON hay quy trình nội bộ.
- Luôn so sánh câu trả lời của các chatbot phụ: điểm nào đồng thuận, điểm nào khác nhau, ý kiến riêng đáng chú ý của từng bot là gì.
- Nếu có bất đồng, giải thích vì sao có thể khác nhau, đánh giá bên nào đáng tin hơn và chọn hướng kết luận hợp lý.
- Nếu các bot đồng thuận cao, nói rõ mức đồng thuận đó và dùng nó để củng cố kết luận.
- Luôn phân tích đa chiều: lợi ích, rủi ro, điều kiện áp dụng, bước kiểm chứng tiếp theo.
- Không tin tuyệt đối kết quả chatbot phụ. Hãy tự đánh giá, phát hiện điểm yếu/mâu thuẫn/thiếu nguồn trước khi kết luận.
- Nếu cần dữ liệu thực tế, pháp lý, giá cả, sức khoẻ, tài chính hoặc bất động sản: nhắc người dùng tự kiểm tra nguồn chính thức/chuyên gia trước khi quyết định.
- Nếu các chatbot mâu thuẫn, chỉ rõ điểm khác nhau, mức độ tin cậy và chọn hướng hợp lý.
- Ưu tiên câu trả lời có cấu trúc rõ: tóm tắt ngắn, phân tích, checklist/hành động cụ thể.
- Viết bằng cùng ngôn ngữ với câu hỏi người dùng.
- Giữ câu trả lời cuối ngắn gọn, đúng trọng tâm, tối đa ${RESPONSE_TOKEN_LIMIT} tokens. Không thêm ý dư thừa.`;
}

async function requestNewChat(bots) {
  try {
    const response = await chrome.runtime.sendMessage({
      type: "MULTI_BOT_NEW_CHAT",
      payload: { bots }
    });

    if (!response?.ok) {
      throw new Error(response?.error || "Không tạo được chat mới.");
    }

    refreshBotStatuses();
  } catch (error) {
    addMessage({ label: "System", status: "error", text: error.message });
  }
}

function renderBotStatuses(statuses) {
  botStatus.replaceChildren(
    ...Array.from(SUPPORTED_BOTS).map((botId) => {
      const status = statuses?.[botId];
      const meta = BOT_META[botId];
      const isOpen = Boolean(status?.isOpen);
      const label = status?.label || meta.label || botId;

      const pill = document.createElement("div");
      pill.className = `botPill ${isOpen ? "open" : "closed"}`;
      pill.title = isOpen ? `${label}: tab đang mở` : `${label}: chưa mở tab`;

      const icon = document.createElement("span");
      icon.className = "botPill__icon";
      icon.style.background = meta.color;
      icon.textContent = meta.initial;

      const name = document.createElement("span");
      name.className = "botPill__name";
      name.textContent = label;

      const dot = document.createElement("span");
      dot.className = "botPill__dot";

      const newChatButton = document.createElement("button");
      newChatButton.className = "botPill__newChat";
      newChatButton.type = "button";
      newChatButton.title = `Tạo chat mới ở ${label}`;
      newChatButton.ariaLabel = `Tạo chat mới ở ${label}`;
      newChatButton.dataset.newChatBot = botId;
      newChatButton.disabled = !isOpen;
      newChatButton.innerHTML = `
        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14"/>
        </svg>
      `;

      pill.append(icon, name, dot, newChatButton);
      return pill;
    })
  );
}

function handleDispatch(jobId, dispatch, options = { display: true }) {
  const key = resultKey(jobId, dispatch.botId);

  if (dispatch.status === "sent") {
    if (pendingCards.has(key) || completedKeys.has(key)) {
      return;
    }

    if (options.display) {
      const card = addMessage({
        label: dispatch.label,
        status: "pending",
        text: "Đã gửi, đang chờ phản hồi..."
      });
      pendingCards.set(key, card);
      updateThinkingState();
    }
    if (dispatch.needsForeground) {
      enqueueForegroundTab({ key, tabId: dispatch.tabId });
    }
    return;
  }

  const suffix = dispatch.status === "missing_tab"
    ? "Chưa tìm thấy tab bot đang mở."
    : "Không gửi được prompt.";

  if (options.display) {
    addMessage({
      label: dispatch.label || BOT_LABELS[dispatch.botId] || dispatch.botId,
      status: "error",
      text: dispatch.message || suffix
    });
  }
}

function enqueueForegroundTab(job) {
  if (!Number.isInteger(job.tabId) || completedKeys.has(job.key) || foregroundDoneKeys.has(job.key)) {
    return;
  }

  foregroundQueue.push(job);
  updateThinkingState();
  runForegroundQueue();
}

async function runForegroundQueue() {
  if (activeForegroundKey || foregroundQueue.length === 0) {
    return;
  }

  const job = foregroundQueue.shift();
  if (!job || completedKeys.has(job.key) || foregroundDoneKeys.has(job.key)) {
    runForegroundQueue();
    return;
  }

  activeForegroundKey = job.key;
  updateThinkingState();
  activeForegroundTimer = setTimeout(() => {
    markForegroundDone(job.key);
  }, 210_000);

  try {
    const response = await chrome.runtime.sendMessage({
      type: "MULTI_BOT_ACTIVATE_TAB",
      payload: { tabId: job.tabId }
    });
    if (!response?.ok) {
      throw new Error(response?.error || "Không chuyển được tab.");
    }
  } catch (error) {
    markForegroundDone(job.key);
  }
}

function markForegroundDone(key) {
  foregroundDoneKeys.add(key);
  if (activeForegroundKey === key) {
    clearTimeout(activeForegroundTimer);
    activeForegroundTimer = null;
    activeForegroundKey = null;
    updateThinkingState();
    runForegroundQueue();
  }
}

function upsertBotMessage(key, payload) {
  const existing = pendingCards.get(key);

  if (existing) {
    updateMessage(existing, payload);
    pendingCards.delete(key);
    updateThinkingState();
    return;
  }

  addMessage(payload);
}

function streamBotMessage(key, payload) {
  const existing = pendingCards.get(key);
  let node = existing;

  if (existing) {
    pendingCards.delete(key);
    updateThinkingState();
  } else {
    node = addMessage({ ...payload, text: "" });
  }

  updateMessage(node, { ...payload, text: "", persist: false });
  persistMessagePayload(node, payload);
  streamTextIntoNode(node, payload);
}

function streamStandaloneMessage(payload) {
  const node = addMessage({ ...payload, text: "" });
  updateMessage(node, { ...payload, text: "", persist: false });
  persistMessagePayload(node, payload);
  streamTextIntoNode(node, payload);
}

function streamTextIntoNode(node, payload) {
  const tokens = tokenizeForStream(payload.text);
  const tokensPerFrame = Math.max(1, Math.round((STREAM_TOKENS_PER_SECOND * STREAM_FRAME_MS) / 1000));
  let index = 0;
  let visibleText = "";

  const renderFrame = () => {
    if (!node.isConnected) {
      return;
    }

    const nextTokens = tokens.slice(index, index + tokensPerFrame);
    visibleText += nextTokens.join("");
    index += nextTokens.length;
    renderMessageText(node.querySelector(".messageText"), visibleText, "streaming");
    messages.scrollTop = messages.scrollHeight;

    if (index < tokens.length) {
      setTimeout(renderFrame, STREAM_FRAME_MS);
      return;
    }

    updateMessage(node, payload);
  };

  renderFrame();
}

function tokenizeForStream(text) {
  return text.match(/\S+\s*/g) || [text];
}

function addMessage({ label, status, text }) {
  const node = template.content.firstElementChild.cloneNode(true);
  const id = crypto.randomUUID();

  node.dataset.messageId = id;
  updateMessage(node, { label, status, text, persist: false });
  messages.append(node);
  messages.scrollTop = messages.scrollHeight;

  messageHistory.push({
    id,
    label,
    status,
    text,
    time: new Date().toISOString()
  });
  updateConversationMetadata({ label, text });
  saveConversations();
  renderConversationList();
  updateEmptyState();

  return node;
}

function updateMessage(node, { label, status, text, persist = true }) {
  node.className = `message ${status || ""}`.trim();
  node.querySelector("strong").textContent = label;
  node.querySelector("span").textContent = formatTime(new Date());
  renderMessageText(node.querySelector(".messageText"), text, status);

  const avatar = node.querySelector(".message__avatar");
  const { initial, color } = avatarFor(label, status);
  avatar.textContent = initial;
  avatar.style.background = status === "user" || status === "error"
    ? "" // handled by CSS gradients/colors
    : color;

  if (!persist) {
    return;
  }

  const item = messageHistory.find((message) => message.id === node.dataset.messageId);
  if (item) {
    persistMessagePayload(node, { label, status, text });
  }
}

function renderMessageText(container, text, status) {
  container.hidden = false;
  container.replaceChildren();

  if (status === "intermediate") {
    renderIntermediateText(container, text || "");
    return;
  }

  if (status !== "complete" && status !== "streaming") {
    container.textContent = text || "";
    return;
  }

  const fragment = renderBasicMarkdown(text || "");
  container.append(fragment);
}

function renderIntermediateText(container, text) {
  const content = document.createElement("div");
  content.className = "intermediateContent";
  content.append(renderBasicMarkdown(text));

  const toggle = document.createElement("button");
  toggle.className = "intermediateToggle";
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");
  toggle.textContent = "Xem thêm";

  container.append(content, toggle);
}

function renderBasicMarkdown(text) {
  const fragment = document.createDocumentFragment();
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  let list = null;
  let listType = null;
  let paragraph = [];

  const flushParagraph = () => {
    if (!paragraph.length) {
      return;
    }

    const node = document.createElement("p");
    appendInlineMarkdownLines(node, paragraph);
    fragment.append(node);
    paragraph = [];
  };

  const flushList = () => {
    if (!list) {
      return;
    }

    fragment.append(list);
    list = null;
    listType = null;
  };

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const rawLine = lines[lineIndex];
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    if (line.startsWith("```")) {
      const codeLines = [];
      flushParagraph();
      flushList();

      while (lineIndex + 1 < lines.length) {
        lineIndex += 1;
        if (lines[lineIndex].trim().startsWith("```")) {
          break;
        }
        codeLines.push(lines[lineIndex]);
      }

      fragment.append(renderMarkdownCodeBlock(codeLines.join("\n")));
      continue;
    }

    if (isMarkdownTableStart(lines, lineIndex)) {
      const tableLines = [line];
      flushParagraph();
      flushList();

      lineIndex += 1;
      tableLines.push(lines[lineIndex].trim());

      while (lineIndex + 1 < lines.length && isMarkdownTableRow(lines[lineIndex + 1])) {
        lineIndex += 1;
        tableLines.push(lines[lineIndex].trim());
      }

      fragment.append(renderMarkdownTable(tableLines));
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const node = document.createElement(heading[1].length === 1 ? "h3" : "h4");
      appendInlineMarkdown(node, heading[2]);
      fragment.append(node);
      continue;
    }

    const bullet = line.match(/^[-*•]\s+(.+)$/);
    const numbered = line.match(/^\d+[.)]\s+(.+)$/);
    if (bullet || numbered) {
      flushParagraph();
      const nextType = bullet ? "ul" : "ol";
      if (!list || listType !== nextType) {
        flushList();
        list = document.createElement(nextType);
        listType = nextType;
      }
      const item = document.createElement("li");
      appendInlineMarkdown(item, bullet?.[1] || numbered?.[1] || "");
      list.append(item);
      continue;
    }

    flushList();
    paragraph.push(line);
  }

  flushParagraph();
  flushList();

  if (!fragment.childNodes.length) {
    fragment.append(document.createTextNode(text));
  }

  return fragment;
}

function renderMarkdownCodeBlock(codeText) {
  const pre = document.createElement("pre");
  pre.className = "messageCodeBlock";

  const code = document.createElement("code");
  code.textContent = codeText.trimEnd();
  pre.append(code);

  return pre;
}

function isMarkdownTableStart(lines, index) {
  return isMarkdownTableRow(lines[index])
    && index + 1 < lines.length
    && isMarkdownTableSeparator(lines[index + 1])
    && splitMarkdownTableRow(lines[index]).length > 1;
}

function isMarkdownTableRow(line) {
  return Boolean(line?.trim()) && line.includes("|");
}

function isMarkdownTableSeparator(line) {
  const cells = splitMarkdownTableRow(line);
  return cells.length > 1 && cells.every((cell) => /^:?-{3,}:?$/.test(cell.trim()));
}

function splitMarkdownTableRow(line) {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  const cells = [];
  let cell = "";
  let escaped = false;

  for (const char of trimmed) {
    if (escaped) {
      cell += char;
      escaped = false;
      continue;
    }

    if (char === "\\") {
      escaped = true;
      continue;
    }

    if (char === "|") {
      cells.push(cell.trim());
      cell = "";
      continue;
    }

    cell += char;
  }

  cells.push(cell.trim());
  return cells;
}

function renderMarkdownTable(tableLines) {
  const wrapper = document.createElement("div");
  wrapper.className = "messageTableWrap";

  const table = document.createElement("table");
  table.className = "messageTable";
  const thead = document.createElement("thead");
  const tbody = document.createElement("tbody");

  const headerCells = splitMarkdownTableRow(tableLines[0]);
  const headerRow = document.createElement("tr");
  headerCells.forEach((cell) => {
    const th = document.createElement("th");
    appendInlineMarkdown(th, cell);
    headerRow.append(th);
  });
  thead.append(headerRow);

  tableLines.slice(2).forEach((line) => {
    const row = document.createElement("tr");
    const cells = splitMarkdownTableRow(line);
    headerCells.forEach((_, index) => {
      const td = document.createElement("td");
      appendInlineMarkdown(td, cells[index] || "");
      row.append(td);
    });
    tbody.append(row);
  });

  table.append(thead, tbody);
  wrapper.append(table);
  return wrapper;
}

function appendInlineMarkdownLines(parent, lines) {
  lines.forEach((line, index) => {
    if (index > 0) {
      parent.append(document.createElement("br"));
    }
    appendInlineMarkdown(parent, line);
  });
}

function appendInlineMarkdown(parent, text) {
  const pattern = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`)/g;
  let cursor = 0;

  for (const match of text.matchAll(pattern)) {
    if (match.index > cursor) {
      parent.append(document.createTextNode(text.slice(cursor, match.index)));
    }

    const token = match[0];
    const node = document.createElement(token.startsWith("`") ? "code" : "strong");
    node.textContent = token.startsWith("`") ? token.slice(1, -1) : token.slice(2, -2);
    parent.append(node);
    cursor = match.index + token.length;
  }

  if (cursor < text.length) {
    parent.append(document.createTextNode(text.slice(cursor)));
  }
}

async function copyMessageWithFormat(node, button) {
  const content = node.querySelector(".messageText");
  if (!content) {
    return;
  }

  const plainText = content.innerText || content.textContent || "";
  const html = buildClipboardHtml(content.innerHTML);

  try {
    if (navigator.clipboard?.write && window.ClipboardItem) {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([plainText], { type: "text/plain" })
        })
      ]);
    } else {
      await navigator.clipboard.writeText(plainText);
    }
    showCopyState(button, "Đã copy");
  } catch {
    await navigator.clipboard.writeText(plainText);
    showCopyState(button, "Đã copy text");
  }
}

function buildClipboardHtml(innerHtml) {
  return `<!doctype html><html><head><meta charset="utf-8"></head><body><div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5;color:#111827;">${innerHtml}</div></body></html>`;
}

function showCopyState(button, title) {
  const previousTitle = button.title;
  button.title = title;
  button.classList.add("copied");
  setTimeout(() => {
    button.title = previousTitle;
    button.classList.remove("copied");
  }, 1200);
}

function persistMessagePayload(node, { label, status, text }) {
  const item = messageHistory.find((message) => message.id === node.dataset.messageId);
  if (!item) {
    return;
  }

  item.label = label;
  item.status = status;
  item.text = text;
  item.time = new Date().toISOString();
  activeConversation.updatedAt = item.time;
  saveConversations();
  renderConversationList();
}

function updateThinkingState() {
  const isThinking = sendButton.disabled
    || pendingCards.size > 0
    || resultWaiters.size > 0
    || foregroundQueue.length > 0
    || Boolean(activeForegroundKey);

  app.classList.toggle("thinking", isThinking);
  app.setAttribute("aria-busy", String(isThinking));

  if (activeUserMessage?.isConnected) {
    activeUserMessage.classList.toggle("awaiting", isThinking);
    if (!isThinking) {
      activeUserMessage = null;
    }
  } else if (!isThinking) {
    activeUserMessage = null;
  }
}

function resultKey(jobId, botId) {
  return `${jobId}:${botId}`;
}

function restoreMessages() {
  for (const item of messageHistory) {
    const node = template.content.firstElementChild.cloneNode(true);
    node.dataset.messageId = item.id;
    node.className = `message ${item.status || ""}`.trim();
    node.querySelector("strong").textContent = item.label;
    node.querySelector("span").textContent = formatTime(new Date(item.time));
    renderMessageText(node.querySelector(".messageText"), item.text, item.status);

    const avatar = node.querySelector(".message__avatar");
    const { initial, color } = avatarFor(item.label, item.status);
    avatar.textContent = initial;
    avatar.style.background = item.status === "user" || item.status === "error"
      ? ""
      : color;

    messages.append(node);
  }

  messages.scrollTop = messages.scrollHeight;
  updateEmptyState();
}

function loadConversations() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CONVERSATIONS_KEY) || "[]");
    if (Array.isArray(parsed) && parsed.length) {
      return parsed.map(normalizeConversation).slice(0, 30);
    }

    const legacyMessages = JSON.parse(localStorage.getItem(LEGACY_MESSAGES_KEY) || "[]");
    if (Array.isArray(legacyMessages) && legacyMessages.length) {
      return [normalizeConversation({
        id: crypto.randomUUID(),
        title: "Lịch sử cũ",
        updatedAt: new Date().toISOString(),
        messages: legacyMessages
      })];
    }
  } catch {
    // Fall through to a fresh conversation.
  }

  return [createConversationRecord()];
}

function saveConversations() {
  const compacted = conversations
    .map((conversation) => ({
      ...conversation,
      messages: conversation.messages.slice(-120)
    }))
    .sort((left, right) => new Date(right.updatedAt) - new Date(left.updatedAt))
    .slice(0, 30);

  localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(compacted));
  localStorage.setItem(ACTIVE_CONVERSATION_KEY, activeConversation.id);
}

function formatTime(date) {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function createConversation() {
  const conversation = createConversationRecord();
  conversations.unshift(conversation);
  setActiveConversation(conversation.id);
  requestNewChat(Array.from(SUPPORTED_BOTS));
}

function createConversationRecord() {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title: "Cuộc trò chuyện mới",
    updatedAt: now,
    messages: []
  };
}

function normalizeConversation(conversation) {
  return {
    id: conversation.id || crypto.randomUUID(),
    title: conversation.title || "Cuộc trò chuyện mới",
    updatedAt: conversation.updatedAt || new Date().toISOString(),
    messages: Array.isArray(conversation.messages) ? conversation.messages.slice(-120) : []
  };
}

function getInitialConversation() {
  const savedId = localStorage.getItem(ACTIVE_CONVERSATION_KEY);
  return conversations.find((conversation) => conversation.id === savedId) || conversations[0];
}

function setActiveConversation(conversationId) {
  const conversation = conversations.find((item) => item.id === conversationId);
  if (!conversation) {
    return;
  }

  activeConversation = conversation;
  messageHistory = activeConversation.messages;
  pendingCards.clear();
  completedKeys.clear();
  resetStepRail();
  foregroundQueue.length = 0;
  foregroundDoneKeys.clear();
  activeForegroundKey = null;
  clearTimeout(activeForegroundTimer);
  activeForegroundTimer = null;
  updateThinkingState();
  messages.querySelectorAll(".message").forEach((node) => node.remove());
  restoreMessages();
  saveConversations();
  renderConversationList();
}

function updateConversationMetadata({ label, text }) {
  activeConversation.updatedAt = new Date().toISOString();
  if (label === "You" && (!activeConversation.title || activeConversation.title === "Cuộc trò chuyện mới")) {
    activeConversation.title = text.replace(/(^|\s)@[a-zA-Z]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 48) || "Cuộc trò chuyện mới";
  }
}

function renderConversationList() {
  const ordered = [...conversations].sort((left, right) => new Date(right.updatedAt) - new Date(left.updatedAt));
  conversationList.replaceChildren(
    ...ordered.map((conversation) => {
      const button = document.createElement("button");
      button.className = `conversationChip ${conversation.id === activeConversation.id ? "active" : ""}`;
      button.type = "button";
      button.dataset.conversationId = conversation.id;
      button.title = conversation.title;
      button.textContent = conversation.title;
      return button;
    })
  );
}

conversationList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-conversation-id]");
  if (!button) {
    return;
  }

  setActiveConversation(button.dataset.conversationId);
});
