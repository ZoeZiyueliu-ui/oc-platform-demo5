const segmentButtons = document.querySelectorAll(".segment button");
const screens = document.querySelectorAll(".focus-target");
const homeTabs = document.querySelectorAll("[data-home-tab]");
const homePanels = document.querySelectorAll("[data-panel]");
const homeSubTabs = document.querySelector(".home-sub-tabs");
const homeFilterButtons = document.querySelectorAll("[data-home-filter]");
const filterableTabs = new Set(["recommend", "follow"]);
const homeFilterNames = new Set(["character", "world"]);
const marketTabs = document.querySelectorAll("[data-market-tab]");
const marketPanels = document.querySelectorAll("[data-market-panel]");
const favoriteTabs = document.querySelectorAll("[data-favorite-tab]");
const worldTabs = document.querySelectorAll("[data-world-tab]");
const worldPanels = document.querySelectorAll("[data-world-panel]");
const draggableBlocks = document.querySelectorAll("[data-drag-block]");
const editorToolButtons = document.querySelectorAll("[data-editor-tool]");
const editorPanels = document.querySelectorAll("[data-editor-panel]");
const editorCanvas = document.querySelector(".editor-canvas");
const colorPads = document.querySelectorAll("[data-color-pad]");
const characterCanvas = document.querySelector(".character-full-card");

let currentHomeTab = "recommend";
let currentHomeFilter = "character";
let currentFavoriteTab = "all";
let currentEditorTool = "font";
let currentScreen = "home";
let selectedCanvasBlock = null;
const savedMarketCards = new Map();
const removedScreens = new Set(["character", "editor"]);

function focusScreen(name) {
  if (removedScreens.has(name)) name = "market";
  currentScreen = name;

  segmentButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.focus === name);
  });

  screens.forEach((screen) => {
    const shouldHighlight = screen.dataset.screen === name;
    screen.classList.toggle("highlight", shouldHighlight);
    if (shouldHighlight) {
      screen.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      if (screen.dataset.screen === "worldStories") {
        const scroller = screen.querySelector(".world-project-scroll");
        screen.classList.toggle("story-collapsed", (scroller?.scrollTop || 0) > 8);
      }
    }
  });
}

segmentButtons.forEach((button) => {
  button.addEventListener("click", () => focusScreen(button.dataset.focus));
});

function applyHomeFilter() {
  const activePanel = document.querySelector(`[data-panel="${currentHomeTab}"]`);
  const cards = activePanel?.querySelectorAll("[data-kind]") || [];

  cards.forEach((card) => {
    const shouldHide = card.dataset.kind !== currentHomeFilter;
    card.classList.toggle("is-filtered-out", shouldHide);
  });
}

function setHomeTab(tabName) {
  currentHomeTab = tabName;
  if (filterableTabs.has(tabName) && !homeFilterNames.has(currentHomeFilter)) {
    currentHomeFilter = "character";
  }

  homeTabs.forEach((button) => {
    button.classList.toggle("active", button.dataset.homeTab === tabName);
  });

  homePanels.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.panel === tabName);
  });

  const shouldShowFilters = filterableTabs.has(tabName);
  homeSubTabs?.classList.toggle("visible", shouldShowFilters);
  homeFilterButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.homeFilter === currentHomeFilter);
  });

  applyHomeFilter();
}

homeTabs.forEach((button) => {
  button.addEventListener("click", () => setHomeTab(button.dataset.homeTab));
});

homeFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentHomeFilter = button.dataset.homeFilter;
    homeFilterButtons.forEach((item) => {
      item.classList.toggle("active", item === button);
    });
    applyHomeFilter();
  });
});

document.querySelectorAll("[data-jump]").forEach((item) => {
  item.addEventListener("click", () => focusScreen(item.dataset.jump));
});

document.querySelectorAll(".quick-like").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const isLiked = button.classList.toggle("liked");
    button.textContent = isLiked ? "♥" : "♡";
  });
});

document.querySelectorAll(".shop-grid article").forEach((card) => {
  const button = document.createElement("button");
  button.className = "market-fav";
  button.type = "button";
  button.setAttribute("aria-label", "收藏");
  button.textContent = "⌑";
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const isSaved = button.classList.toggle("saved");
    button.textContent = isSaved ? "◆" : "⌑";
    syncFavoriteCard(card, isSaved);
  });
  card.append(button);
});

function syncFavoriteCard(card, isSaved) {
  const title = card.querySelector("strong")?.textContent?.trim() || "未命名招募";
  const price = card.querySelector("p")?.textContent?.trim() || "";
  const tag = card.querySelector("span")?.textContent?.trim() || "招募";
  const artClass = card.querySelector(".art")?.className || "art template-soft";
  const key = `${title}-${price}`;
  if (isSaved) {
    savedMarketCards.set(key, { title, price, tag, artClass, category: getFavoriteCategory(tag) });
  } else {
    savedMarketCards.delete(key);
  }
  renderFavoriteList();
}

function renderFavoriteList() {
  const list = document.querySelector("[data-favorite-list]");
  const count = document.querySelector("[data-favorite-count]");
  if (!list) return;

  const allItems = Array.from(savedMarketCards.values());
  const items = allItems.filter((item) => currentFavoriteTab === "all" || item.category === currentFavoriteTab);
  if (count) count.textContent = String(allItems.length);
  list.innerHTML = "";
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "favorite-empty";
    empty.textContent = "收藏招募帖子后会出现在这里。";
    list.append(empty);
    return;
  }

  items.forEach((item) => {
    const row = document.createElement("article");
    row.className = "favorite-shop-card";
    row.innerHTML = `<div class="${item.artClass}"></div><span>${item.tag}</span><strong>${item.title}</strong><p>${item.price}</p>`;
    list.append(row);
  });
}

function getFavoriteCategory(tag) {
  if (/服装|服设/.test(tag)) return "role";
  if (/人设|角色/.test(tag)) return "role";
  if (/世界|故事|文字/.test(tag)) return "text";
  return "visual";
}

favoriteTabs.forEach((button) => {
  button.addEventListener("click", () => {
    currentFavoriteTab = button.dataset.favoriteTab;
    favoriteTabs.forEach((item) => item.classList.toggle("active", item === button));
    renderFavoriteList();
  });
});

document.querySelectorAll(".bottom-nav button").forEach((button) => {
  const label = button.textContent;
  if (label.includes("首页")) button.addEventListener("click", () => focusScreen("home"));
  if (label.includes("世界")) button.addEventListener("click", () => focusScreen("world"));
  if (label.includes("市集") || label.includes("招募")) button.addEventListener("click", () => focusScreen("market"));
  if (label.includes("我的")) button.addEventListener("click", () => focusScreen("mine"));
  if (button.classList.contains("create")) {
    button.addEventListener("click", () => {
      const screenName = button.closest(".phone")?.dataset.screen || currentScreen;
      const addScreens = {
        worldStories: "addStoryChapter",
        worldCharacters: "addCharacter",
        worldTerms: "addVocabulary"
      };
      focusScreen(addScreens[screenName] || "editor");
    });
  }
});

function setMarketTab(tabName) {
  marketTabs.forEach((button) => {
    button.classList.toggle("active", button.dataset.marketTab === tabName);
  });
  marketPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.marketPanel === tabName);
  });
}

marketTabs.forEach((button) => {
  button.addEventListener("click", () => setMarketTab(button.dataset.marketTab));
});

document.querySelectorAll("[data-market-jump]").forEach((item) => {
  item.addEventListener("click", () => setMarketTab(item.dataset.marketJump));
});

function setWorldTab(tabName) {
  worldTabs.forEach((button) => {
    button.classList.toggle("active", button.dataset.worldTab === tabName);
  });
  worldPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.worldPanel === tabName);
  });
}

worldTabs.forEach((button) => {
  button.addEventListener("click", () => setWorldTab(button.dataset.worldTab));
});

document.querySelectorAll(".world-recruit-card[data-jump='worldDetail']").forEach((card) => {
  card.addEventListener("click", () => {
    const title = card.querySelector("h4")?.textContent?.trim();
    const targetTitle = document.querySelector("[data-world-project-title]");
    if (title && targetTitle) targetTitle.textContent = title;
  });
});

const modeContainers = document.querySelectorAll("[data-world-mode]");
const storyModeButtons = document.querySelectorAll("[data-story-mode]");
const archiveButtons = document.querySelectorAll("[data-archive-target]");
const archiveSections = document.querySelectorAll("[data-archive-section]");
const worldPopover = document.querySelector("[data-world-popover]");
const popoverTitle = document.querySelector("[data-popover-title]");
const popoverNote = document.querySelector("[data-popover-note]");
const popoverEditor = document.querySelector("[data-popover-editor]");
const popoverSave = document.querySelector("[data-save-popover]");
const popoverCharacter = document.querySelector("[data-popover-character]");
const characterName = document.querySelector("[data-character-name]");
const characterDesc = document.querySelector("[data-character-desc]");
const lexiconPermissionButton = document.querySelector("[data-toggle-lexicon]");
const termDefinitions = {
  星轨潮汐: "舰队跃迁前后出现的星图偏移现象，会影响航线判断。",
  第三航线: "流亡舰队早期使用的隐秘航道，目前只剩残缺坐标。",
  银灯协议: "旧纪元救援协议，触发后会广播遗迹坐标和求救信号。",
  旧港灯塔: "第三航线末端的导航设施，只有银灯协议启动后才会短暂显形。",
  归航信标: "用于把失散船员坐标写回共享档案馆的信号装置。",
  雾潮窗口: "星轨潮汐退去后的短暂安全时段，适合校准航线。",
  共享档案馆: "企划成员共同维护的角色、剧情和专有词资料库。"
};
const characterDefinitions = {
  岚: "舰队导航员 / 所属用户可编辑 / 擅长星图解读",
  雾见: "记录员 / 他人角色只读 / 擅长遗迹语言",
  星灯: "灯塔维护员 / 我的角色 / 擅长解读旧港信号",
  海砂: "补给官 / 我的角色 / 负责遗迹物资与舰队账册",
  白昼: "未来观测员 / 他人角色只读 / 留下归航信号",
  鸢尾: "档案管理员 / 他人角色只读 / 负责共享图册"
};
let currentStoryMode = "preview";
let lexiconCollaborative = true;

function setArchiveSection(name) {
  archiveButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.archiveTarget === name);
  });
  archiveSections.forEach((section) => {
    const isActive = section.dataset.archiveSection === name;
    section.classList.toggle("active", isActive);
    if (isActive) {
      section.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
  if (worldPopover && !worldPopover.hidden) worldPopover.hidden = true;
}

function setStoryMode(mode) {
  currentStoryMode = mode;
  modeContainers.forEach((container) => {
    container.setAttribute("data-world-mode", mode);
  });
  document.querySelectorAll("[data-story-editable]").forEach((item) => {
    item.contentEditable = mode === "edit" ? "true" : "false";
  });
  storyModeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.storyMode === mode);
  });
  if (worldPopover && !worldPopover.hidden) {
    worldPopover.hidden = true;
  }
}

function placePopover(source) {
  const phone = source?.closest?.(".phone");
  if (phone && worldPopover && worldPopover.parentElement !== phone) {
    phone.append(worldPopover);
  }
}

function updateTermDefinition(term, nextValue) {
  termDefinitions[term] = nextValue;
  syncTermDefinitions();
  document.querySelectorAll(`[data-term-def-display="${term}"]`).forEach((item) => {
    item.textContent = nextValue;
  });
}

function openTermPopover(term, source) {
  if (!worldPopover || !popoverTitle || !popoverNote || !popoverEditor || !popoverSave || !popoverCharacter) return;
  placePopover(source);
  const canEdit = currentStoryMode === "edit" && lexiconCollaborative;
  popoverTitle.textContent = term;
  popoverNote.textContent = canEdit ? "编辑模式 · 定义会同步到专有名词档案" : "预览模式 · 仅查看";
  popoverEditor.value = termDefinitions[term] || "";
  popoverEditor.readOnly = !canEdit;
  popoverEditor.dataset.activeTerm = term;
  delete popoverEditor.dataset.activeCharacter;
  popoverEditor.hidden = false;
  popoverCharacter.hidden = true;
  popoverSave.hidden = !canEdit;
  worldPopover.hidden = false;
}

let lastStoryTermPointer = { target: null, time: 0 };

function handleStoryTermMention(event) {
  const termTarget = event.target.closest?.(".story-entry .linked-term");
  if (!termTarget) return;
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation?.();
  if (event.type === "click" && lastStoryTermPointer.target === termTarget && Date.now() - lastStoryTermPointer.time < 450) {
    return;
  }
  if (event.type === "pointerdown") {
    lastStoryTermPointer = { target: termTarget, time: Date.now() };
  }
  openTermPopover(termTarget.dataset.term, termTarget);
}

document.addEventListener("pointerdown", handleStoryTermMention, true);
document.addEventListener("click", handleStoryTermMention, true);

function openCharacterPopover(target, source) {
  if (!worldPopover || !popoverTitle || !popoverNote || !popoverEditor || !popoverSave || !popoverCharacter) return;
  placePopover(source);
  const record = target.dataset.characterId
    ? CharacterStore.getByID(target.dataset.characterId)
    : CharacterStore.getByName(target.dataset.character);
  const name = record?.name || target.dataset.character;
  const ownedBySelf = (record?.owner || target.dataset.owner) === "self";
  const canEdit = ownedBySelf;
  popoverTitle.textContent = name;
  popoverNote.textContent = canEdit ? "我的角色 · 可以直接编辑简介" : "仅查看 · 人物只有所属用户可以编辑";
  popoverEditor.value = record?.desc || characterDefinitions[name] || "";
  popoverEditor.readOnly = !canEdit;
  popoverEditor.dataset.activeCharacter = name;
  popoverEditor.dataset.activeCharacterId = record?.id || "";
  delete popoverEditor.dataset.activeTerm;
  popoverEditor.hidden = false;
  popoverSave.hidden = !canEdit;
  characterName && (characterName.textContent = name);
  characterDesc && (characterDesc.textContent = record?.desc || characterDefinitions[name] || "");
  popoverCharacter.hidden = false;
  worldPopover.hidden = false;
}

storyModeButtons.forEach((button) => {
  button.addEventListener("click", () => setStoryMode(button.dataset.storyMode));
});

function jumpStoryTarget(button) {
  const target = document.getElementById(button.dataset.storyTarget);
  if (!target) return;
  document.querySelectorAll("[data-story-target]").forEach((item) => {
    item.classList.toggle("active", item === button);
  });
  const scroller = button.closest(".phone")?.querySelector(".world-project-scroll");
  if (scroller) {
    const scrollerTop = scroller.getBoundingClientRect().top;
    const targetTop = target.getBoundingClientRect().top;
    scroller.scrollTo({
      top: scroller.scrollTop + targetTop - scrollerTop - 12,
      behavior: "smooth"
    });
  }
}

document.querySelectorAll("[data-story-target]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    jumpStoryTarget(button);
  });
});

document.addEventListener("click", (event) => {
  const storyTarget = event.target.closest("[data-story-target]");
  if (storyTarget) {
    event.stopPropagation();
    jumpStoryTarget(storyTarget);
    return;
  }
  const termTarget = event.target.closest("[data-term-open], .linked-term");
  if (termTarget) {
    event.stopPropagation();
    openTermPopover(termTarget.dataset.termOpen || termTarget.dataset.term, termTarget);
    return;
  }
  const characterTarget = event.target.closest("[data-character-open], .linked-character");
  if (characterTarget) {
    event.stopPropagation();
    openCharacterPopover({
      dataset: {
        character: characterTarget.dataset.characterOpen || characterTarget.dataset.character,
        characterId: characterTarget.dataset.characterId || "",
        owner: characterTarget.dataset.owner || "self"
      }
    }, characterTarget);
  }
});

archiveButtons.forEach((button) => {
  button.addEventListener("click", () => setArchiveSection(button.dataset.archiveTarget));
});

document.querySelectorAll(".linked-term").forEach((term) => {
  term.addEventListener("click", (event) => {
    event.stopPropagation();
    openTermPopover(term.dataset.term, term);
  });
});

document.querySelectorAll("[data-term-open]").forEach((term) => {
  term.addEventListener("click", (event) => {
    event.stopPropagation();
    openTermPopover(term.dataset.termOpen, term);
  });
});

document.querySelectorAll(".linked-character").forEach((character) => {
  character.addEventListener("click", (event) => {
    event.stopPropagation();
    openCharacterPopover(character, character);
  });
});

document.querySelectorAll("[data-character-card], [data-character-open]").forEach((item) => {
  item.addEventListener("click", (event) => {
    event.stopPropagation();
    openCharacterPopover({
      dataset: {
        character: item.dataset.characterCard || item.dataset.characterOpen,
        owner: item.dataset.owner || "self"
      }
    }, item);
  });
});

document.querySelectorAll("[data-close-popover]").forEach((button) => {
  button.addEventListener("click", () => {
    if (worldPopover) worldPopover.hidden = true;
  });
});

popoverEditor?.addEventListener("input", () => {
  const term = popoverEditor.dataset.activeTerm;
  const character = popoverEditor.dataset.activeCharacter;
  const characterId = popoverEditor.dataset.activeCharacterId;
  if (term && !popoverEditor.readOnly) updateTermDefinition(term, popoverEditor.value);
  if (character && !popoverEditor.readOnly) {
    if (characterId) {
      CharacterStore.update(characterId, { desc: popoverEditor.value });
    } else {
      characterDefinitions[character] = popoverEditor.value;
    }
    characterDesc && (characterDesc.textContent = popoverEditor.value);
    document.querySelectorAll(`[data-character-card="${character}"] p`).forEach((item) => {
      item.textContent = popoverEditor.value;
    });
  }
});

popoverSave?.addEventListener("click", () => {
  if (worldPopover) worldPopover.hidden = true;
});

lexiconPermissionButton?.addEventListener("click", () => {
  lexiconCollaborative = !lexiconCollaborative;
  lexiconPermissionButton.textContent = lexiconCollaborative ? "关闭专有词共编" : "开启专有词共编";
});

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;"
  }[char]));
}

function readStore(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (_error) {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_error) {
    // localStorage can fail for very large image data; keep the current UI state usable.
  }
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`;
}

function normalizeText(value) {
  return (value || "").replace(/\s+/g, " ").trim();
}

const defaultCharacterRecords = Array.from(document.querySelectorAll(".character-archive-list article")).map((item, index) => ({
  id: item.dataset.characterId || `character-${index + 1}`,
  name: item.dataset.characterOpen || item.querySelector("strong")?.textContent?.trim() || `角色${index + 1}`,
  desc: item.querySelector("p")?.textContent?.trim() || "角色简介待补充",
  owner: item.dataset.owner || "self",
  artClass: item.querySelector(".art")?.className || "art avatar-yellow",
  image: ""
}));

const defaultStoryRecords = Array.from(document.querySelectorAll(".story-entry")).map((item, index) => ({
  id: item.id || `story-${index + 1}`,
  label: item.querySelector(".story-label")?.textContent?.trim() || `第${index + 1}幕`,
  title: item.querySelector("h4")?.textContent?.trim() || "未命名剧情",
  body: normalizeText(item.querySelector("p")?.textContent || "")
}));

let characterRecords = readStore("gulog.characterStore.v1", defaultCharacterRecords);
let storyRecords = readStore("gulog.storyStore.v1", defaultStoryRecords);

const CharacterStore = {
  list() {
    return characterRecords;
  },
  getByID(id) {
    return characterRecords.find((item) => item.id === id);
  },
  getByName(name) {
    return characterRecords.find((item) => item.name === name);
  },
  add(record) {
    const next = { ...record, id: record.id || makeId("character") };
    characterRecords = [...characterRecords.filter((item) => item.id !== next.id), next];
    saveCharacterStore();
    return next;
  },
  update(id, patch) {
    characterRecords = characterRecords.map((item) => item.id === id ? { ...item, ...patch } : item);
    saveCharacterStore();
    return this.getByID(id);
  }
};

function saveCharacterStore() {
  writeStore("gulog.characterStore.v1", characterRecords);
  syncCharacterDefinitions();
  renderCharacterArchive();
  renderStoryList();
  renderRelationshipGraphViewV2();
}

function saveStoryStore() {
  writeStore("gulog.storyStore.v1", storyRecords);
}

function syncCharacterDefinitions() {
  characterRecords.forEach((item) => {
    characterDefinitions[item.name] = item.desc;
  });
}

function syncTermDefinitions() {
  writeStore("gulog.termDefinitions.v1", termDefinitions);
}

Object.assign(termDefinitions, readStore("gulog.termDefinitions.v1", {}));
syncCharacterDefinitions();

const MentionParser = {
  parse(plainText, characters) {
    const characterTokens = characters
      .filter((item) => item.name)
      .map((item) => ({ type: "character", label: item.name, character: item }));
    const termTokens = Object.keys(termDefinitions)
      .filter(Boolean)
      .map((term) => ({ type: "term", label: term }));
    const tokens = [...characterTokens, ...termTokens].sort((a, b) => b.label.length - a.label.length);
    const segments = [];
    let cursor = 0;

    while (cursor < plainText.length) {
      const token = tokens.find((item) => plainText.startsWith(item.label, cursor));
      if (!token) {
        segments.push({ type: "text", value: plainText[cursor] });
        cursor += 1;
        continue;
      }
      if (token.type === "character") {
        segments.push({
          type: "characterMention",
          characterID: token.character.id,
          displayName: token.character.name,
          owner: token.character.owner
        });
      } else {
        segments.push({ type: "termMention", term: token.label });
      }
      cursor += token.label.length;
    }

    return segments;
  }
};

function renderMentionText(plainText) {
  return MentionParser.parse(plainText, CharacterStore.list()).map((segment) => {
    if (segment.type === "characterMention") {
      return `<mark class="linked-character" data-character-id="${escapeHtml(segment.characterID)}" data-character="${escapeHtml(segment.displayName)}" data-owner="${escapeHtml(segment.owner || "self")}">${escapeHtml(segment.displayName)}</mark>`;
    }
    if (segment.type === "termMention") {
      return `<mark class="linked-term" data-term="${escapeHtml(segment.term)}">${escapeHtml(segment.term)}</mark>`;
    }
    return escapeHtml(segment.value);
  }).join("");
}

function renderStoryList() {
  const storyBlock = document.querySelector(".story-block");
  const storyToc = document.querySelector(".story-toc");
  if (!storyBlock || !storyToc) return;

  storyToc.innerHTML = "";
  storyBlock.innerHTML = "";
  storyRecords.forEach((story, index) => {
    const button = document.createElement("button");
    button.dataset.storyTarget = story.id;
    button.classList.toggle("active", index === 1);
    button.textContent = story.label;
    storyToc.append(button);

    const article = document.createElement("article");
    article.className = "story-entry";
    article.id = story.id;
    article.dataset.storyId = story.id;
    article.innerHTML = `
      <span class="story-label" data-story-editable data-story-field="label">${escapeHtml(story.label)}</span>
      <h4 data-story-editable data-story-field="title">${escapeHtml(story.title)}</h4>
      <p data-story-editable data-story-field="body">${renderMentionText(story.body)}</p>
    `;
    storyBlock.append(article);
  });
  setStoryMode(currentStoryMode);
}

function renderCharacterArchive() {
  const list = document.querySelector(".character-archive-list");
  if (!list) return;

  list.innerHTML = "";
  CharacterStore.list().forEach((item) => {
    const article = document.createElement("article");
    article.dataset.characterOpen = item.name;
    article.dataset.characterId = item.id;
    article.dataset.owner = item.owner || "self";
    const avatar = item.image
      ? `<img class="archive-avatar-image" src="${item.image}" alt="${escapeHtml(item.name)}" />`
      : `<div class="${escapeHtml(item.artClass || "art avatar-yellow")}"></div>`;
    article.innerHTML = `${avatar}<div><strong>${escapeHtml(item.name)}</strong><p>${escapeHtml(item.desc)}</p></div><span>${item.owner === "other" ? "只读" : "我的角色"}</span>`;
    list.append(article);
  });
}

function renderLexiconArchive() {
  const list = document.querySelector(".lexicon-list");
  if (!list) return;
  list.innerHTML = "";
  Object.entries(termDefinitions).forEach(([term, definition]) => {
    const article = document.createElement("article");
    article.dataset.termCard = term;
    article.dataset.termOpen = term;
    article.innerHTML = `<strong>${escapeHtml(term)}</strong><p data-term-def-display="${escapeHtml(term)}">${escapeHtml(definition)}</p>`;
    list.append(article);
  });
}

function addStoryChapter(form) {
  const next = {
    id: makeId("story"),
    label: form.elements.label.value.trim() || "新章节",
    title: form.elements.title.value.trim() || "未命名剧情",
    body: form.elements.body.value.trim() || "这里记录新的剧情内容。"
  };
  storyRecords = [...storyRecords, next];
  saveStoryStore();
  renderStoryList();
}

function addCharacterArchive(form) {
  const name = form.elements.name.value.trim() || "新角色";
  const desc = form.elements.desc.value.trim() || "我的角色 / 待补充简介";
  const record = CharacterStore.add({
    name,
    desc,
    owner: "self",
    artClass: "art avatar-yellow",
    image: ""
  });

  const imageFile = form.elements.image?.files?.[0];
  if (imageFile) {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      CharacterStore.update(record.id, { image: reader.result });
    });
    reader.readAsDataURL(imageFile);
  }
}

function addVocabularyArchive(form) {
  const term = form.elements.term.value.trim() || "新词汇";
  const definition = form.elements.definition.value.trim() || "这里记录词汇定义。";
  termDefinitions[term] = definition;
  syncTermDefinitions();
  renderLexiconArchive();
  renderStoryList();
}

renderStoryList();
renderCharacterArchive();
renderLexiconArchive();

document.addEventListener("blur", (event) => {
  const field = event.target.closest?.("[data-story-field]");
  if (!field) return;
  const article = field.closest(".story-entry");
  const story = storyRecords.find((item) => item.id === article?.dataset.storyId);
  if (!story) return;
  story[field.dataset.storyField] = normalizeText(field.textContent);
  saveStoryStore();
  renderStoryList();
}, true);

document.querySelectorAll("[data-add-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const type = form.dataset.addForm;
    if (type === "story") {
      addStoryChapter(form);
      focusScreen("worldStories");
    }
    if (type === "character") {
      addCharacterArchive(form);
      focusScreen("worldCharacters");
    }
    if (type === "vocabulary") {
      addVocabularyArchive(form);
      focusScreen("worldTerms");
    }
  });
});

const storyPhone = document.querySelector('.phone[data-screen="worldStories"]');
const storyScroller = storyPhone?.querySelector(".world-project-scroll");
storyScroller?.addEventListener("scroll", () => {
  storyPhone.classList.toggle("story-collapsed", storyScroller.scrollTop > 8);
});

focusScreen(currentScreen);

function setEditorTool(toolName) {
  currentEditorTool = toolName;
  editorToolButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.editorTool === toolName);
  });
  editorPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.editorPanel === toolName);
  });
  editorCanvas?.classList.toggle("layer-enabled", toolName === "layer");
  editorCanvas?.dataset && (editorCanvas.dataset.activeTool = toolName);
  updateSelectedImageDelete(selectedCanvasBlock);
}

editorToolButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setEditorTool(button.dataset.editorTool);
    if (button.dataset.editorTool === "font") addCanvasItem("text");
  });
});

colorPads.forEach((pad) => {
  const handle = pad.querySelector("[data-color-handle]");
  if (!handle) return;

  function moveHandle(event) {
    const rect = pad.getBoundingClientRect();
    const nextX = Math.min(Math.max(event.clientX - rect.left, 0), rect.width);
    const nextY = Math.min(Math.max(event.clientY - rect.top, 0), rect.height);
    handle.style.left = `${nextX}px`;
    handle.style.top = `${nextY}px`;
  }

  pad.addEventListener("pointerdown", (event) => {
    pad.setPointerCapture(event.pointerId);
    moveHandle(event);
  });

  pad.addEventListener("pointermove", (event) => {
    if (pad.hasPointerCapture(event.pointerId)) moveHandle(event);
  });
});

function syncEditorBlockToCharacter(block) {
  const syncId = block.dataset.syncId;
  const sourceCanvas = block.closest(".editor-canvas");
  if (!syncId || !sourceCanvas || !characterCanvas) return;

  const target = characterCanvas.querySelector(`[data-sync-id="${syncId}"]`);
  if (!target) return;

  const sourceRect = sourceCanvas.getBoundingClientRect();
  const blockRect = block.getBoundingClientRect();
  const xRatio = (blockRect.left - sourceRect.left) / sourceRect.width;
  const yRatio = (blockRect.top - sourceRect.top) / sourceRect.height;
  const widthRatio = blockRect.width / sourceRect.width;

  target.style.setProperty("left", `${Math.max(0, Math.min(1, xRatio)) * 100}%`, "important");
  target.style.setProperty("top", `${Math.max(0, Math.min(1, yRatio)) * 100}%`, "important");
  target.style.setProperty("right", "auto", "important");
  target.style.setProperty("bottom", "auto", "important");
  target.style.setProperty("width", `${Math.max(0.08, Math.min(0.9, widthRatio)) * 100}%`, "important");
  target.style.transform = block.dataset.scale ? `scale(${block.dataset.scale})` : "none";
  target.dataset.scale = block.dataset.scale || "1";
  target.style.zIndex = block.style.zIndex || target.style.zIndex;
  target.style.opacity = block.style.opacity || target.style.opacity;
}

function makeDraggable(block) {
  let startX = 0;
  let startY = 0;
  let originX = 0;
  let originY = 0;
  const activePointers = new Map();
  let pinchStartDistance = 0;
  let pinchStartScale = 1;
  let originZ = 1;

  if (!block.dataset.itemType) {
    if (block.matches("img, .uploaded-image-block")) block.dataset.itemType = "image";
    else if (block.matches(".sticker")) block.dataset.itemType = "sticker";
    else if (block.matches(".added-shape-block")) block.dataset.itemType = "shape";
    else block.dataset.itemType = "text";
  }

  block.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".canvas-delete")) return;
    const canvas = block.closest(".editor-canvas") || block.closest(".character-full-card");
    const isEditorCanvas = canvas?.classList.contains("editor-canvas");
    if (!canvas) return;
    if (isEditorCanvas) {
      const type = block.dataset.itemType;
      const isToolMatch =
        currentEditorTool === type ||
        (currentEditorTool === "font" && type === "text") ||
        (currentEditorTool === "background" && type === "image");
      if (!isToolMatch && currentEditorTool !== "layer") return;
    }

    const blockRect = block.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    selectedCanvasBlock = block;
    document.querySelectorAll(".editor-canvas [data-drag-block]").forEach((item) => {
      item.classList.toggle("is-selected", item === block);
    });
    updateSelectedImageDelete(block);
    startX = event.clientX;
    startY = event.clientY;
    originX = blockRect.left - canvasRect.left;
    originY = blockRect.top - canvasRect.top;
    originZ = Number(block.style.zIndex || getComputedStyle(block).zIndex || 1) || 1;

    if (isEditorCanvas && currentEditorTool === "layer") {
      block.setPointerCapture(event.pointerId);
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      return;
    }

    block.style.setProperty("left", `${originX}px`, "important");
    block.style.setProperty("top", `${originY}px`, "important");
    block.style.setProperty("right", "auto", "important");
    block.style.setProperty("bottom", "auto", "important");
    block.style.transform = "none";
    block.setPointerCapture(event.pointerId);
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  });

  block.addEventListener("pointermove", (event) => {
    if (!block.hasPointerCapture(event.pointerId)) return;
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (currentEditorTool === "layer" && block.closest(".editor-canvas")) {
      const nextZ = Math.min(Math.max(originZ + Math.round((startY - event.clientY) / 18), 1), 30);
      block.style.zIndex = String(nextZ);
      syncEditorBlockToCharacter(block);
      return;
    }

    if (activePointers.size >= 2) {
      const points = Array.from(activePointers.values());
      const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
      if (!pinchStartDistance) {
        pinchStartDistance = distance;
        pinchStartScale = Number(block.dataset.scale || 1);
      }
      const nextScale = Math.min(Math.max(pinchStartScale * (distance / pinchStartDistance), 0.62), 1.65);
      block.dataset.scale = String(nextScale);
      block.style.transform = `scale(${nextScale})`;
      syncEditorBlockToCharacter(block);
      updateSelectedImageDelete(block);
      return;
    }

    const canvas = block.closest(".editor-canvas") || block.closest(".character-full-card");
    const maxX = canvas.clientWidth - block.offsetWidth;
    const maxY = canvas.clientHeight - block.offsetHeight;
    const nextX = Math.min(Math.max(originX + event.clientX - startX, 0), maxX);
    const nextY = Math.min(Math.max(originY + event.clientY - startY, 0), maxY);
    block.style.setProperty("left", `${nextX}px`, "important");
    block.style.setProperty("top", `${nextY}px`, "important");
    syncEditorBlockToCharacter(block);
    updateSelectedImageDelete(block);
  });

  function clearPointer(event) {
    activePointers.delete(event.pointerId);
    if (activePointers.size < 2) {
      pinchStartDistance = 0;
    }
  }

  block.addEventListener("pointerup", clearPointer);
  block.addEventListener("pointercancel", clearPointer);
}

draggableBlocks.forEach(makeDraggable);

document.querySelectorAll(".editor-canvas [data-sync-id]").forEach(syncEditorBlockToCharacter);

let addedItemCount = 0;

function addDeleteButton(editorItem, previewItem) {
  const syncId = editorItem.dataset.syncId;
  const targets = [editorItem, previewItem];

  targets.forEach((item) => {
    const close = document.createElement("button");
    close.type = "button";
    close.className = "canvas-delete";
    close.setAttribute("aria-label", "删除");
    close.textContent = "×";
    close.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });
    close.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      document.querySelectorAll(`[data-sync-id="${syncId}"]`).forEach((target) => target.remove());
    });
    item.append(close);
  });
}

function addCanvasItem(kind, label = "") {
  if (!editorCanvas || !characterCanvas) return;

  addedItemCount += 1;
  const syncId = `${kind}-${addedItemCount}`;
  const editorItem = document.createElement("div");
  const previewItem = document.createElement("div");

  editorItem.dataset.dragBlock = "";
  editorItem.dataset.syncId = syncId;
  previewItem.dataset.dragBlock = "";
  previewItem.dataset.syncId = syncId;
  editorItem.dataset.layerItem = "";
  previewItem.dataset.layerItem = "";

  if (kind === "text") {
    editorItem.dataset.itemType = "text";
    previewItem.dataset.itemType = "text";
    editorItem.className = "draggable-text-block added-text-block";
    previewItem.className = "floating-profile added-text-block";
    editorItem.innerHTML = "<span>新文字</span><strong>点击字体可继续调整</strong>";
    previewItem.innerHTML = "<span>新文字</span><strong>点击字体可继续调整</strong>";
    editorItem.style.background = "transparent";
    previewItem.style.background = "transparent";
    editorItem.style.left = "12%";
    editorItem.style.top = "26%";
  } else if (kind === "sticker") {
    editorItem.dataset.itemType = "sticker";
    previewItem.dataset.itemType = "sticker";
    editorItem.className = "sticker added-sticker-block";
    previewItem.className = "sticker added-sticker-block";
    editorItem.textContent = label || "✦";
    previewItem.textContent = label || "✦";
    editorItem.style.left = "64%";
    editorItem.style.top = "24%";
  } else if (kind === "image") {
    editorItem.className = "uploaded-image-block added-upload-block";
    previewItem.className = "uploaded-image-block added-upload-block";
    editorItem.dataset.itemType = "image";
    previewItem.dataset.itemType = "image";
    editorItem.innerHTML = "<span>图片</span>";
    previewItem.innerHTML = "<span>图片</span>";
    editorItem.style.left = "54%";
    editorItem.style.top = "12%";
    editorItem.style.zIndex = "2";
  } else {
    editorItem.dataset.itemType = "shape";
    previewItem.dataset.itemType = "shape";
    const shape = getShapeConfig(label || "square-outline");
    editorItem.className = `added-shape-block shape-frame-block ${shape.className}`;
    previewItem.className = `added-shape-block shape-frame-block ${shape.className}`;
    editorItem.textContent = "";
    previewItem.textContent = "";
    editorItem.dataset.shapeKind = label || "square-outline";
    previewItem.dataset.shapeKind = label || "square-outline";
    editorItem.style.left = "68%";
    editorItem.style.top = "32%";
  }

  editorCanvas.append(editorItem);
  characterCanvas.append(previewItem);
  addDeleteButton(editorItem, previewItem);
  makeDraggable(editorItem);
  makeDraggable(previewItem);
  selectedCanvasBlock = editorItem;
  document.querySelectorAll(".editor-canvas [data-drag-block]").forEach((item) => {
    item.classList.toggle("is-selected", item === editorItem);
  });
  updateSelectedImageDelete(editorItem);
  syncEditorBlockToCharacter(editorItem);
}

function updateSelectedImageDelete(block) {
  if (!editorCanvas) return;
  let button = editorCanvas.querySelector(".selected-image-delete");
  if (!button) {
    button = document.createElement("button");
    button.type = "button";
    button.className = "canvas-delete selected-image-delete";
    button.setAttribute("aria-label", "删除图片");
    button.textContent = "×";
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!selectedCanvasBlock || selectedCanvasBlock.dataset.itemType !== "image") return;
      const syncId = selectedCanvasBlock.dataset.syncId;
      document.querySelectorAll(`[data-sync-id="${syncId}"]`).forEach((target) => target.remove());
      selectedCanvasBlock = null;
      button.hidden = true;
    });
    editorCanvas.append(button);
  }

  if (!block || block.dataset.itemType !== "image" || currentEditorTool !== "background") {
    button.hidden = true;
    return;
  }

  const canvasRect = editorCanvas.getBoundingClientRect();
  const blockRect = block.getBoundingClientRect();
  button.hidden = false;
  button.style.left = `${blockRect.right - canvasRect.left - 12}px`;
  button.style.top = `${blockRect.top - canvasRect.top - 10}px`;
}

document.querySelectorAll("[data-add-upload]").forEach((button) => {
  button.addEventListener("click", () => addCanvasItem("image"));
});

function getShapeConfig(kind) {
  const configs = {
    "square-solid": { className: "shape-square is-solid" },
    "square-outline": { className: "shape-square is-outline" },
    "circle-solid": { className: "shape-circle is-solid" },
    "circle-outline": { className: "shape-circle is-outline" },
    "diamond-solid": { className: "shape-diamond is-solid" },
    "diamond-outline": { className: "shape-diamond is-outline" },
    "quad-solid": { className: "shape-quad is-solid" },
    "quad-outline": { className: "shape-quad is-outline" }
  };
  return configs[kind] || configs["square-outline"];
}

document.querySelectorAll("[data-add-shape]").forEach((button) => {
  button.addEventListener("click", () => addCanvasItem("shape", button.dataset.addShape || button.textContent.trim()));
});

document.querySelectorAll("[data-add-background]").forEach((button) => {
  button.addEventListener("click", () => addCanvasItem("image"));
});

document.querySelectorAll("[data-opacity]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!selectedCanvasBlock || selectedCanvasBlock.dataset.itemType !== "image") return;
    selectedCanvasBlock.style.opacity = button.dataset.opacity;
    syncEditorBlockToCharacter(selectedCanvasBlock);
  });
});

document.querySelectorAll("[data-opacity-range]").forEach((range) => {
  const valueLabel = range.closest(".upload-opacity")?.querySelector("[data-opacity-value]");
  range.addEventListener("input", () => {
    const opacity = Number(range.value) / 100;
    if (valueLabel) valueLabel.textContent = `${range.value}%`;
    if (!selectedCanvasBlock || selectedCanvasBlock.dataset.itemType !== "image") return;
    selectedCanvasBlock.style.opacity = String(opacity);
    syncEditorBlockToCharacter(selectedCanvasBlock);
  });
});

document.querySelectorAll("[data-shape-opacity-range]").forEach((range) => {
  const valueLabel = range.closest(".shape-opacity")?.querySelector("[data-shape-opacity-value]");
  range.addEventListener("input", () => {
    const opacity = Number(range.value) / 100;
    if (valueLabel) valueLabel.textContent = `${range.value}%`;
    if (!selectedCanvasBlock || selectedCanvasBlock.dataset.itemType !== "shape") return;
    selectedCanvasBlock.style.opacity = String(opacity);
    syncEditorBlockToCharacter(selectedCanvasBlock);
  });
});

document.querySelectorAll("[data-text-opacity-range]").forEach((range) => {
  const valueLabel = range.closest(".font-layer")?.querySelector("[data-text-opacity-value]");
  range.addEventListener("input", () => {
    const opacity = Number(range.value) / 100;
    if (valueLabel) valueLabel.textContent = `${range.value}%`;
    if (!selectedCanvasBlock || selectedCanvasBlock.dataset.itemType !== "text") return;
    selectedCanvasBlock.style.opacity = String(opacity);
    syncEditorBlockToCharacter(selectedCanvasBlock);
  });
});

document.querySelectorAll("[data-shape-color-pad]").forEach((pad) => {
  const handle = pad.querySelector("[data-shape-color-handle]");
  function updateShapeColor(event) {
    const rect = pad.getBoundingClientRect();
    const nextX = Math.min(Math.max(event.clientX - rect.left, 0), rect.width);
    const nextY = Math.min(Math.max(event.clientY - rect.top, 0), rect.height);
    const hue = Math.round((nextX / rect.width) * 360);
    const lightness = Math.round(72 - (nextY / rect.height) * 34);
    const color = `hsl(${hue} 88% ${lightness}%)`;
    if (handle) {
      handle.style.left = `${nextX}px`;
      handle.style.top = `${nextY}px`;
    }
    if (!selectedCanvasBlock || selectedCanvasBlock.dataset.itemType !== "shape") return;
    selectedCanvasBlock.style.setProperty("--shape-color", color);
    const target = characterCanvas?.querySelector(`[data-sync-id="${selectedCanvasBlock.dataset.syncId}"]`);
    if (target) target.style.setProperty("--shape-color", color);
  }
  pad.addEventListener("pointerdown", (event) => {
    pad.setPointerCapture(event.pointerId);
    updateShapeColor(event);
  });
  pad.addEventListener("pointermove", (event) => {
    if (pad.hasPointerCapture(event.pointerId)) updateShapeColor(event);
  });
});

document.querySelectorAll("[data-layer-step]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!selectedCanvasBlock) return;
    const current = Number(selectedCanvasBlock.style.zIndex || getComputedStyle(selectedCanvasBlock).zIndex || 1) || 1;
    const next = button.dataset.layerStep === "front" ? current + 1 : current - 1;
    selectedCanvasBlock.style.zIndex = String(Math.min(Math.max(next, 1), 30));
    syncEditorBlockToCharacter(selectedCanvasBlock);
  });
});

document.querySelectorAll(".sticker-strip button").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    addCanvasItem("sticker", button.textContent.trim());
  });
});

const canvasTransform = {
  x: 0,
  y: 0,
  scale: 1
};

function applyCanvasTransform() {
  [editorCanvas, characterCanvas].forEach((canvas) => {
    if (!canvas) return;
    canvas.style.setProperty("--canvas-x", `${canvasTransform.x}px`);
    canvas.style.setProperty("--canvas-y", `${canvasTransform.y}px`);
    canvas.style.setProperty("--canvas-scale", canvasTransform.scale);
  });
}

function makeCanvasTransformable(canvas) {
  if (!canvas) return;

  const pointers = new Map();
  let startX = 0;
  let startY = 0;
  let startCanvasX = 0;
  let startCanvasY = 0;
  let startDistance = 0;
  let startScale = 1;

  canvas.addEventListener("pointerdown", (event) => {
    if (!canvas.classList.contains("canvas-move-enabled")) return;
    if (event.target.closest("[data-drag-block], button")) return;

    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    startX = event.clientX;
    startY = event.clientY;
    startCanvasX = canvasTransform.x;
    startCanvasY = canvasTransform.y;
    startScale = canvasTransform.scale;
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!canvas.hasPointerCapture(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.size >= 2) {
      const points = Array.from(pointers.values());
      const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
      if (!startDistance) startDistance = distance;
      canvasTransform.scale = Math.min(Math.max(startScale * (distance / startDistance), 0.78), 1.42);
    } else {
      canvasTransform.x = Math.min(Math.max(startCanvasX + event.clientX - startX, -42), 42);
      canvasTransform.y = Math.min(Math.max(startCanvasY + event.clientY - startY, -58), 58);
    }

    applyCanvasTransform();
  });

  function clearPointer(event) {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) {
      startDistance = 0;
      startScale = canvasTransform.scale;
    }
  }

  canvas.addEventListener("pointerup", clearPointer);
  canvas.addEventListener("pointercancel", clearPointer);
}

makeCanvasTransformable(editorCanvas);
applyCanvasTransform();

const graphDefault = {
  id: "graph-main",
  title: "星鸢舰队人物关系图",
  nodes: [
    { id: "node-lan", characterID: "character-1", positionX: 96, positionY: 92 },
    { id: "node-wujian", characterID: "character-2", positionX: 226, positionY: 166 },
    { id: "node-xingdeng", characterID: "character-3", positionX: 126, positionY: 284 }
  ],
  edges: [
    { id: "edge-1", fromNodeID: "node-lan", toNodeID: "node-wujian", relationshipType: "同盟", note: "共同校准第三航线。", color: "#2f76f6", lineStyle: "solid" },
    { id: "edge-2", fromNodeID: "node-lan", toNodeID: "node-xingdeng", relationshipType: "协作", note: "追踪旧港灯塔信号。", color: "#f6b800", lineStyle: "dashed" }
  ],
  updatedAt: Date.now()
};

let relationshipGraph = readStore("gulog.relationshipGraph.v1", graphDefault);
let selectedGraphEdgeID = "";
let relationshipGraphMode = "preview";
let relationshipCreationState = { state: "idle" };
let selectedGraphNodeID = "";
let pendingRelationship = null;
const graphView = { x: 0, y: 0, scale: 1 };
const graphCanvas = document.querySelector("[data-relationship-canvas-v2]");
const graphNodesLayer = document.querySelector("[data-relationship-nodes-v2]");
const graphSvg = document.querySelector("[data-relationship-svg-v2]");
const relationshipForm = document.querySelector("[data-relationship-form-v2]");
const graphModeButtons = document.querySelectorAll("[data-graph-mode-v2]");
const graphPickHint = document.querySelector("[data-graph-pick-hint-v2]");
const relationshipSheetTitle = document.querySelector("[data-relationship-sheet-title-v2]");
const nodeSheet = document.querySelector("[data-node-sheet-v2]");
const nodeChoiceList = document.querySelector("[data-node-choice-list-v2]");
const nodeSheetMessage = document.querySelector("[data-node-sheet-message-v2]");
const RelationshipGraphViewModelV2 = {
  get mode() {
    return relationshipGraphMode;
  },
  get relationBuildState() {
    return relationshipCreationState;
  },
  setMode(mode) {
    setRelationshipGraphModeV2(mode);
  },
  setRelationBuildState(nextState) {
    setRelationshipCreationStateV2(nextState);
  },
  resetRelationBuild() {
    setRelationshipCreationStateV2({ state: "idle" });
    pendingRelationship = null;
  }
};

function saveRelationshipGraph() {
  relationshipGraph.updatedAt = Date.now();
  writeStore("gulog.relationshipGraph.v1", relationshipGraph);
}

function characterLabelByID(id) {
  const character = CharacterStore.getByID(id);
  return character ? character.name : "已删除角色";
}

function isRelationshipGraphEditingV2() {
  return relationshipGraphMode === "edit";
}

function renderRelationshipNodeChoiceSheetV2() {
  if (!nodeChoiceList) return;
  const addedIDs = new Set(relationshipGraph.nodes.map((node) => node.characterID));
  nodeChoiceList.innerHTML = CharacterStore.list()
    .map((character) => {
      const exists = addedIDs.has(character.id);
      const avatar = character.image
        ? `<img src="${character.image}" alt="${escapeHtml(character.name)}" />`
        : `<span class="${escapeHtml(character.artClass || "art avatar-yellow")}"></span>`;
      return `<button type="button" data-add-character-node="${escapeHtml(character.id)}" class="${exists ? "is-existing" : ""}">${avatar}<strong>${escapeHtml(character.name)}</strong><small>${exists ? "该角色已存在" : escapeHtml(character.desc)}</small></button>`;
    })
    .join("");
}

function applyRelationshipGraphCanvasViewV2() {
  if (!graphCanvas) return;
  graphCanvas.style.setProperty("--graph-x", `${graphView.x}px`);
  graphCanvas.style.setProperty("--graph-y", `${graphView.y}px`);
  graphCanvas.style.setProperty("--graph-scale", graphView.scale);
}

function updateRelationshipGraphHintV2() {
  if (!graphPickHint) return;
  if (relationshipGraphMode !== "edit") {
    graphPickHint.hidden = true;
    return;
  }
  if (relationshipCreationState.state === "selectingFirst") {
    graphPickHint.textContent = "请选择第一个角色";
    graphPickHint.hidden = false;
    return;
  }
  if (relationshipCreationState.state === "selectingSecond") {
    graphPickHint.textContent = "请选择第二个角色";
    graphPickHint.hidden = false;
    return;
  }
  graphPickHint.hidden = true;
}

function setRelationshipCreationStateV2(nextState) {
  relationshipCreationState = nextState;
  updateRelationshipGraphHintV2();
}

function setRelationshipGraphModeV2(mode) {
  relationshipGraphMode = mode === "edit" ? "edit" : "preview";
  setRelationshipCreationStateV2({ state: "idle" });
  pendingRelationship = null;
  const phone = document.querySelector('.phone[data-screen="relationshipGraph"]');
  phone?.setAttribute("data-graph-mode-v2", relationshipGraphMode);
  graphModeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.graphModeV2 === relationshipGraphMode);
  });
  selectedGraphEdgeID = "";
  selectedGraphNodeID = "";
  if (relationshipForm) relationshipForm.hidden = true;
  if (nodeSheet) nodeSheet.hidden = true;
  updateRelationshipGraphHintV2();
  renderRelationshipGraphViewV2();
}

function edgeOffset(edge, from, to) {
  const siblings = relationshipGraph.edges.filter((item) => {
    const sameDirection = item.fromNodeID === edge.fromNodeID && item.toNodeID === edge.toNodeID;
    const reverseDirection = item.fromNodeID === edge.toNodeID && item.toNodeID === edge.fromNodeID;
    return sameDirection || reverseDirection;
  });
  const index = Math.max(0, siblings.findIndex((item) => item.id === edge.id));
  const centeredIndex = index - (siblings.length - 1) / 2;
  const dx = to.positionX - from.positionX;
  const dy = to.positionY - from.positionY;
  const length = Math.hypot(dx, dy) || 1;
  const amount = centeredIndex * 14;
  return { x: (-dy / length) * amount, y: (dx / length) * amount };
}

function renderRelationshipGraphCanvasV2() {
  if (!graphSvg) return;
  graphSvg.innerHTML = "";
  relationshipGraph.edges.forEach((edge) => {
    const from = relationshipGraph.nodes.find((node) => node.id === edge.fromNodeID);
    const to = relationshipGraph.nodes.find((node) => node.id === edge.toNodeID);
    if (!from || !to) return;
    const offset = edgeOffset(edge, from, to);
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", String(from.positionX + 77 + offset.x));
    line.setAttribute("y1", String(from.positionY + 41 + offset.y));
    line.setAttribute("x2", String(to.positionX + 77 + offset.x));
    line.setAttribute("y2", String(to.positionY + 41 + offset.y));
    line.setAttribute("stroke", edge.color || "#2f76f6");
    line.setAttribute("stroke-width", "3");
    line.setAttribute("stroke-linecap", "round");
    if (edge.lineStyle === "dashed") line.setAttribute("stroke-dasharray", "8 7");
    if (edge.lineStyle === "dotted") line.setAttribute("stroke-dasharray", "2 8");
    line.dataset.edgeId = edge.id;
    line.classList.toggle("active", edge.id === selectedGraphEdgeID && isRelationshipGraphEditingV2());
    graphSvg.append(line);

    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("x", String((from.positionX + to.positionX) / 2 + 77 + offset.x));
    label.setAttribute("y", String((from.positionY + to.positionY) / 2 + 34 + offset.y));
    label.textContent = edge.relationshipType;
    label.dataset.edgeId = edge.id;
    graphSvg.append(label);
  });
}

function renderRelationshipGraphViewV2() {
  if (!graphCanvas || !graphNodesLayer || !graphSvg) return;
  renderRelationshipNodeChoiceSheetV2();
  graphNodesLayer.innerHTML = "";
  renderRelationshipGraphCanvasV2();

  relationshipGraph.nodes.forEach((node) => {
    const character = CharacterStore.getByID(node.characterID);
    const item = document.createElement("button");
    item.type = "button";
    item.className = "relationship-node";
    item.dataset.nodeId = node.id;
    item.style.left = `${node.positionX}px`;
    item.style.top = `${node.positionY}px`;
    item.setAttribute("aria-label", `${character?.name || "已删除角色"}节点`);
    item.classList.toggle(
      "is-picked",
      relationshipCreationState.firstNodeID === node.id || selectedGraphNodeID === node.id
    );
    const avatar = character?.image
      ? `<img src="${character.image}" alt="${escapeHtml(character.name)}" />`
      : `<span class="${escapeHtml(character?.artClass || "art avatar-yellow")}"></span>`;
    item.innerHTML = `${avatar}<strong>${escapeHtml(character?.name || "已删除角色")}</strong><small>${escapeHtml(character?.desc || "角色档案已缺失")}</small><i>简介</i><b data-delete-graph-node>×</b>`;
    graphNodesLayer.append(item);
    attachRelationshipNodeViewV2(item);
  });
  applyRelationshipGraphCanvasViewV2();
}

function openRelationshipSheetV2(edge = null, fromNodeID = "", toNodeID = "") {
  if (!relationshipForm || !isRelationshipGraphEditingV2()) return;
  selectedGraphEdgeID = edge?.id || "";
  pendingRelationship = edge ? null : { fromNodeID, toNodeID };
  setRelationshipCreationStateV2({ state: "idle" });
  selectedGraphNodeID = "";
  relationshipForm.hidden = false;
  if (relationshipSheetTitle) relationshipSheetTitle.textContent = edge ? "编辑关系" : "CreateRelationship Sheet";
  relationshipForm.elements.from.value = edge?.fromNodeID || fromNodeID || relationshipForm.elements.from.value;
  relationshipForm.elements.to.value = edge?.toNodeID || toNodeID || relationshipForm.elements.to.value;
  relationshipForm.elements.type.value = edge?.relationshipType || "朋友";
  relationshipForm.elements.note.value = edge?.note || "";
  relationshipForm.elements.color.value = edge?.color || "#2f76f6";
  relationshipForm.elements.lineStyle.value = edge?.lineStyle || "solid";
  relationshipForm.querySelectorAll("[data-edge-color-v2]").forEach((button) => {
    button.classList.toggle("active", button.dataset.edgeColorV2 === relationshipForm.elements.color.value);
  });
}

function closeRelationshipSheetV2() {
  if (relationshipForm) relationshipForm.hidden = true;
  selectedGraphEdgeID = "";
  selectedGraphNodeID = "";
  pendingRelationship = null;
  setRelationshipCreationStateV2({ state: "idle" });
  renderRelationshipGraphViewV2();
}

const RelationshipGraphCanvasV2 = {
  render: renderRelationshipGraphCanvasV2,
  applyView: applyRelationshipGraphCanvasViewV2
};

const CreateRelationshipSheetV2 = {
  open: openRelationshipSheetV2,
  close: closeRelationshipSheetV2
};

function attachRelationshipNodeViewV2(nodeElement) {
  let startX = 0;
  let startY = 0;
  let originX = 0;
  let originY = 0;
  let longPressTimer = 0;
  nodeElement.addEventListener("pointerdown", (event) => {
    if (!isRelationshipGraphEditingV2() || relationshipCreationState.state !== "idle") return;
    if (event.target.closest("[data-delete-graph-node]")) return;
    nodeElement.setPointerCapture(event.pointerId);
    startX = event.clientX;
    startY = event.clientY;
    const node = relationshipGraph.nodes.find((item) => item.id === nodeElement.dataset.nodeId);
    originX = node?.positionX || 0;
    originY = node?.positionY || 0;
    selectedGraphNodeID = nodeElement.dataset.nodeId;
    longPressTimer = window.setTimeout(() => {
      nodeElement.classList.add("show-delete-menu");
    }, 520);
  });
  nodeElement.addEventListener("pointermove", (event) => {
    if (!nodeElement.hasPointerCapture(event.pointerId)) return;
    if (longPressTimer && Math.hypot(event.clientX - startX, event.clientY - startY) > 4) {
      window.clearTimeout(longPressTimer);
      longPressTimer = 0;
    }
    const node = relationshipGraph.nodes.find((item) => item.id === nodeElement.dataset.nodeId);
    if (!node) return;
    node.positionX = Math.min(Math.max(originX + (event.clientX - startX) / graphView.scale, 8), 268);
    node.positionY = Math.min(Math.max(originY + (event.clientY - startY) / graphView.scale, 8), 518);
    nodeElement.style.left = `${node.positionX}px`;
    nodeElement.style.top = `${node.positionY}px`;
    renderRelationshipGraphCanvasV2();
  });
  nodeElement.addEventListener("pointerup", () => {
    if (longPressTimer) window.clearTimeout(longPressTimer);
    longPressTimer = 0;
    saveRelationshipGraph();
  });
  nodeElement.addEventListener("pointercancel", () => {
    if (longPressTimer) window.clearTimeout(longPressTimer);
    longPressTimer = 0;
  });
}

const RelationshipNodeViewV2 = {
  attach: attachRelationshipNodeViewV2
};

graphModeButtons.forEach((button) => {
  button.addEventListener("click", () => setRelationshipGraphModeV2(button.dataset.graphModeV2));
});

function addRelationshipNodeFromCharacterV2(characterID) {
  if (!isRelationshipGraphEditingV2()) return;
  if (!characterID) return;
  if (relationshipGraph.nodes.some((node) => node.characterID === characterID)) {
    if (nodeSheetMessage) nodeSheetMessage.textContent = "该角色已存在";
    return;
  }
  relationshipGraph.nodes.push({
    id: makeId("node"),
    characterID,
    positionX: 64 + relationshipGraph.nodes.length * 34,
    positionY: 88 + relationshipGraph.nodes.length * 44
  });
  saveRelationshipGraph();
  if (nodeSheet) nodeSheet.hidden = true;
  if (nodeSheetMessage) nodeSheetMessage.textContent = "";
  renderRelationshipGraphViewV2();
}

document.querySelector("[data-open-node-sheet-v2]")?.addEventListener("click", () => {
  if (!isRelationshipGraphEditingV2()) return;
  setRelationshipCreationStateV2({ state: "idle" });
  if (relationshipForm) relationshipForm.hidden = true;
  if (nodeSheetMessage) nodeSheetMessage.textContent = "";
  renderRelationshipNodeChoiceSheetV2();
  if (nodeSheet) nodeSheet.hidden = false;
});

document.querySelector("[data-close-node-sheet-v2]")?.addEventListener("click", () => {
  if (nodeSheet) nodeSheet.hidden = true;
});

relationshipForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!isRelationshipGraphEditingV2()) return;
  const fromNodeID = relationshipForm.elements.from.value;
  const toNodeID = relationshipForm.elements.to.value;
  if (!fromNodeID || !toNodeID || fromNodeID === toNodeID) return;
  const payload = {
    fromNodeID,
    toNodeID,
    relationshipType: relationshipForm.elements.type.value.trim() || "关系",
    note: relationshipForm.elements.note.value.trim(),
    color: relationshipForm.elements.color.value,
    lineStyle: relationshipForm.elements.lineStyle.value
  };
  if (selectedGraphEdgeID) {
    relationshipGraph.edges = relationshipGraph.edges.map((edge) => edge.id === selectedGraphEdgeID ? { ...edge, ...payload } : edge);
  } else {
    relationshipGraph.edges.push({ id: makeId("edge"), ...payload });
  }
  saveRelationshipGraph();
  relationshipForm.hidden = true;
  pendingRelationship = null;
  setRelationshipCreationStateV2({ state: "idle" });
  renderRelationshipGraphViewV2();
});

relationshipForm?.querySelectorAll("[data-edge-color-v2]").forEach((button) => {
  button.addEventListener("click", () => {
    relationshipForm.elements.color.value = button.dataset.edgeColorV2;
    relationshipForm.querySelectorAll("[data-edge-color-v2]").forEach((item) => {
      item.classList.toggle("active", item === button);
    });
  });
});

document.querySelector("[data-close-relationship-sheet-v2]")?.addEventListener("click", closeRelationshipSheetV2);

document.querySelector("[data-start-relationship-pick-v2]")?.addEventListener("click", () => {
  if (!isRelationshipGraphEditingV2()) return;
  RelationshipGraphViewModelV2.setRelationBuildState({ state: "selectingFirst" });
  selectedGraphEdgeID = "";
  selectedGraphNodeID = "";
  pendingRelationship = null;
  if (nodeSheet) nodeSheet.hidden = true;
  if (relationshipForm) relationshipForm.hidden = true;
  renderRelationshipGraphViewV2();
});

document.querySelector("[data-delete-graph-edge-v2]")?.addEventListener("click", () => {
  if (!isRelationshipGraphEditingV2()) return;
  if (!selectedGraphEdgeID) return;
  relationshipGraph.edges = relationshipGraph.edges.filter((edge) => edge.id !== selectedGraphEdgeID);
  saveRelationshipGraph();
  closeRelationshipSheetV2();
});

function handleNodeTap(nodeID, source) {
  const graphNode = relationshipGraph.nodes.find((item) => item.id === nodeID);
  if (!graphNode) return;
  const firstNodeID = relationshipCreationState.firstNodeID || null;
  const willOpenSheet = relationshipGraphMode === "edit"
    && relationshipCreationState.state === "selectingSecond"
    && nodeID !== firstNodeID;
  console.debug("[RelationshipGraphV2] handleNodeTap", {
    mode: relationshipGraphMode,
    relationBuildState: relationshipCreationState,
    nodeID,
    firstNodeID,
    willOpenSheet
  });

  if (relationshipGraphMode === "preview") {
    RelationshipGraphViewModelV2.resetRelationBuild();
    const character = CharacterStore.getByID(graphNode.characterID);
    if (character) {
      openCharacterPopover({ dataset: { character: character.name, characterId: character.id, owner: character.owner } }, source);
    }
    return;
  }

  if (relationshipGraphMode !== "edit") return;

  if (relationshipCreationState.state === "idle") {
    selectedGraphNodeID = nodeID;
    renderRelationshipGraphViewV2();
    return;
  }

  if (relationshipCreationState.state === "selectingFirst") {
    RelationshipGraphViewModelV2.setRelationBuildState({ state: "selectingSecond", firstNodeID: nodeID });
    selectedGraphNodeID = nodeID;
    renderRelationshipGraphViewV2();
    return;
  }

  if (relationshipCreationState.state === "selectingSecond") {
    if (nodeID === relationshipCreationState.firstNodeID) {
      RelationshipGraphViewModelV2.setRelationBuildState({ state: "selectingSecond", firstNodeID: relationshipCreationState.firstNodeID });
      return;
    }
    openRelationshipSheetV2(null, relationshipCreationState.firstNodeID, nodeID);
    renderRelationshipGraphViewV2();
  }
}

document.addEventListener("click", (event) => {
  const nodeChoice = event.target.closest?.("[data-add-character-node]");
  if (nodeChoice) {
    addRelationshipNodeFromCharacterV2(nodeChoice.dataset.addCharacterNode);
    return;
  }

  const edge = event.target.closest?.("[data-edge-id]");
  if (edge) {
    if (!isRelationshipGraphEditingV2() || relationshipCreationState.state !== "idle") return;
    selectedGraphEdgeID = edge.dataset.edgeId;
    const data = relationshipGraph.edges.find((item) => item.id === selectedGraphEdgeID);
    if (data) openRelationshipSheetV2(data);
    return;
  }

  const deleteNode = event.target.closest?.("[data-delete-graph-node]");
  if (deleteNode) {
    if (!isRelationshipGraphEditingV2()) return;
    const nodeID = deleteNode.closest(".relationship-node")?.dataset.nodeId;
    relationshipGraph.nodes = relationshipGraph.nodes.filter((node) => node.id !== nodeID);
    relationshipGraph.edges = relationshipGraph.edges.filter((edge) => edge.fromNodeID !== nodeID && edge.toNodeID !== nodeID);
    saveRelationshipGraph();
    renderRelationshipGraphViewV2();
    return;
  }

  const node = event.target.closest?.(".relationship-node");
  if (node) {
    handleNodeTap(node.dataset.nodeId, node);
  }
});

document.querySelectorAll("[data-graph-zoom-v2]").forEach((button) => {
  button.addEventListener("click", () => {
    graphView.scale = button.dataset.graphZoomV2 === "in"
      ? Math.min(graphView.scale + 0.12, 1.6)
      : Math.max(graphView.scale - 0.12, 0.7);
    applyRelationshipGraphCanvasViewV2();
  });
});

document.querySelectorAll("[data-graph-reset-v2]").forEach((button) => {
  button.addEventListener("click", () => {
    graphView.x = 0;
    graphView.y = 0;
    graphView.scale = 1;
    applyRelationshipGraphCanvasViewV2();
  });
});

if (graphCanvas) {
  let panning = false;
  let panStartX = 0;
  let panStartY = 0;
  let originPanX = 0;
  let originPanY = 0;
  graphCanvas.addEventListener("pointerdown", (event) => {
    if (relationshipCreationState.state === "selectingFirst" || relationshipCreationState.state === "selectingSecond") return;
    if (event.target.closest(".relationship-node, line, text")) return;
    graphCanvas.setPointerCapture(event.pointerId);
    panning = true;
    panStartX = event.clientX;
    panStartY = event.clientY;
    originPanX = graphView.x;
    originPanY = graphView.y;
  });
  graphCanvas.addEventListener("pointermove", (event) => {
    if (!panning || !graphCanvas.hasPointerCapture(event.pointerId)) return;
    graphView.x = Math.min(Math.max(originPanX + event.clientX - panStartX, -120), 120);
    graphView.y = Math.min(Math.max(originPanY + event.clientY - panStartY, -120), 120);
    applyRelationshipGraphCanvasViewV2();
  });
  graphCanvas.addEventListener("pointerup", () => { panning = false; });
  graphCanvas.addEventListener("pointercancel", () => { panning = false; });
  graphCanvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    graphView.scale = Math.min(Math.max(graphView.scale + (event.deltaY < 0 ? 0.08 : -0.08), 0.7), 1.6);
    applyRelationshipGraphCanvasViewV2();
  }, { passive: false });
}

const defaultGallery = {
  folders: [
    { id: "folder-scene", name: "场景", createdAt: Date.now() - 5000, sortOrder: 1 },
    { id: "folder-character", name: "人物设定", createdAt: Date.now() - 4000, sortOrder: 2 },
    { id: "folder-map", name: "地图", createdAt: Date.now() - 3000, sortOrder: 3 },
    { id: "folder-inspo", name: "灵感", createdAt: Date.now() - 2000, sortOrder: 4 },
    { id: "folder-draft", name: "草稿", createdAt: Date.now() - 1000, sortOrder: 5 }
  ],
  images: []
};
let galleryStore = readStore("gulog.sharedGallery.v1", defaultGallery);
let activeGalleryFolderID = galleryStore.folders[0]?.id || "";

function saveGalleryStore() {
  writeStore("gulog.sharedGallery.v1", galleryStore);
}

function renderGallery() {
  const folderNav = document.querySelector("[data-gallery-folders]");
  const grid = document.querySelector("[data-gallery-grid]");
  const nameInput = document.querySelector("[data-gallery-folder-name]");
  if (!folderNav || !grid) return;

  if (!galleryStore.folders.some((folder) => folder.id === activeGalleryFolderID)) {
    activeGalleryFolderID = galleryStore.folders[0]?.id || "";
  }
  const activeFolder = galleryStore.folders.find((folder) => folder.id === activeGalleryFolderID);
  if (nameInput) nameInput.value = activeFolder?.name || "";
  folderNav.innerHTML = galleryStore.folders
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((folder) => `<button class="${folder.id === activeGalleryFolderID ? "active" : ""}" data-gallery-folder="${escapeHtml(folder.id)}">${escapeHtml(folder.name)}</button>`)
    .join("");

  const images = galleryStore.images.filter((image) => image.folderID === activeGalleryFolderID);
  grid.innerHTML = images.length ? "" : `<p class="favorite-empty">这个文件夹还没有图片。</p>`;
  images.forEach((image) => {
    const card = document.createElement("article");
    card.className = "gallery-image-card";
    card.innerHTML = `
      <button class="gallery-image-preview" data-gallery-preview-id="${escapeHtml(image.id)}"><img src="${image.thumbnailURL || image.localURL}" alt="${escapeHtml(image.title)}" /></button>
      <input data-gallery-title="${escapeHtml(image.id)}" value="${escapeHtml(image.title)}" aria-label="图片标题" />
      <textarea data-gallery-note="${escapeHtml(image.id)}" aria-label="图片备注">${escapeHtml(image.note || "")}</textarea>
      <select data-gallery-move="${escapeHtml(image.id)}">
        ${galleryStore.folders.map((folder) => `<option value="${escapeHtml(folder.id)}" ${folder.id === image.folderID ? "selected" : ""}>${escapeHtml(folder.name)}</option>`).join("")}
      </select>
      <button data-gallery-delete-image="${escapeHtml(image.id)}">删除图片</button>
    `;
    grid.append(card);
  });
}

document.querySelector("[data-gallery-new-folder]")?.addEventListener("click", () => {
  const next = {
    id: makeId("folder"),
    name: `新文件夹 ${galleryStore.folders.length + 1}`,
    createdAt: Date.now(),
    sortOrder: galleryStore.folders.length + 1
  };
  galleryStore.folders.push(next);
  activeGalleryFolderID = next.id;
  saveGalleryStore();
  renderGallery();
});

document.querySelector("[data-gallery-rename-folder]")?.addEventListener("click", () => {
  const input = document.querySelector("[data-gallery-folder-name]");
  const folder = galleryStore.folders.find((item) => item.id === activeGalleryFolderID);
  if (!folder || !input?.value.trim()) return;
  folder.name = input.value.trim();
  saveGalleryStore();
  renderGallery();
});

document.querySelector("[data-gallery-delete-folder]")?.addEventListener("click", () => {
  if (galleryStore.folders.length <= 1) return;
  galleryStore.folders = galleryStore.folders.filter((folder) => folder.id !== activeGalleryFolderID);
  galleryStore.images = galleryStore.images.filter((image) => image.folderID !== activeGalleryFolderID);
  activeGalleryFolderID = galleryStore.folders[0]?.id || "";
  saveGalleryStore();
  renderGallery();
});

document.querySelectorAll("[data-gallery-more]").forEach((button) => {
  button.addEventListener("click", () => {
    const sheet = document.querySelector("[data-gallery-sheet]");
    if (sheet) sheet.hidden = false;
  });
});

document.querySelector("[data-gallery-close-sheet]")?.addEventListener("click", () => {
  const sheet = document.querySelector("[data-gallery-sheet]");
  if (sheet) sheet.hidden = true;
});

document.querySelector("[data-gallery-upload]")?.addEventListener("change", (event) => {
  const files = Array.from(event.target.files || []);
  files.forEach((file) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      galleryStore.images.push({
        id: makeId("image"),
        folderID: activeGalleryFolderID,
        localURL: reader.result,
        thumbnailURL: reader.result,
        title: file.name.replace(/\.[^.]+$/, ""),
        note: "",
        createdAt: Date.now()
      });
      saveGalleryStore();
      renderGallery();
    });
    reader.readAsDataURL(file);
  });
  event.target.value = "";
});

document.addEventListener("click", (event) => {
  const folder = event.target.closest?.("[data-gallery-folder]");
  if (folder) {
    activeGalleryFolderID = folder.dataset.galleryFolder;
    renderGallery();
    return;
  }
  const previewButton = event.target.closest?.("[data-gallery-preview-id]");
  if (previewButton) {
    const image = galleryStore.images.find((item) => item.id === previewButton.dataset.galleryPreviewId);
    const preview = document.querySelector("[data-gallery-preview]");
    if (!image || !preview) return;
    preview.querySelector("img").src = image.localURL;
    preview.querySelector("[data-gallery-preview-title]").textContent = image.title;
    preview.querySelector("[data-gallery-preview-note]").textContent = image.note || "未填写备注";
    preview.hidden = false;
    return;
  }
  const closePreview = event.target.closest?.("[data-gallery-close-preview]");
  if (closePreview) {
    const preview = document.querySelector("[data-gallery-preview]");
    if (preview) preview.hidden = true;
    return;
  }
  const deleteImage = event.target.closest?.("[data-gallery-delete-image]");
  if (deleteImage) {
    galleryStore.images = galleryStore.images.filter((image) => image.id !== deleteImage.dataset.galleryDeleteImage);
    saveGalleryStore();
    renderGallery();
  }
});

document.addEventListener("input", (event) => {
  const title = event.target.closest?.("[data-gallery-title]");
  const note = event.target.closest?.("[data-gallery-note]");
  const move = event.target.closest?.("[data-gallery-move]");
  const imageID = title?.dataset.galleryTitle || note?.dataset.galleryNote || move?.dataset.galleryMove;
  const image = galleryStore.images.find((item) => item.id === imageID);
  if (!image) return;
  if (title) image.title = title.value;
  if (note) image.note = note.value;
  if (move) image.folderID = move.value;
  saveGalleryStore();
  if (move) renderGallery();
});

renderRelationshipGraphViewV2();
setRelationshipGraphModeV2("preview");
renderGallery();

setEditorTool("font");
setHomeTab("recommend");
setMarketTab("visual");
setWorldTab("original");
focusScreen("home");
