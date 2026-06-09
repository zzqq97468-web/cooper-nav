const data = window.NAV_DATA;

const state = {
  query: "",
  category: "all"
};

const searchInput = document.querySelector("#search-input");
const chipsRoot = document.querySelector("#filter-chips");
const featuredGrid = document.querySelector("#featured-grid");
const categoriesGrid = document.querySelector("#categories-grid");
const totalSitesNode = document.querySelector("#total-sites");
const featuredCountNode = document.querySelector("#featured-count");
const categoryCountNode = document.querySelector("#category-count");
const cardTemplate = document.querySelector("#site-card-template");
const categoryTemplate = document.querySelector("#category-template");

function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function getFavicon(url) {
  try {
    const hostname = new URL(url).hostname;
    return `https://icons.duckduckgo.com/ip3/${hostname}.ico`;
  } catch {
    return "";
  }
}

function getFallbackIcon(name) {
  const label = (name || "?").trim().charAt(0).toUpperCase();
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffb46f" />
          <stop offset="100%" stop-color="#ff6b2c" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#g)" />
      <text
        x="50%"
        y="54%"
        text-anchor="middle"
        dominant-baseline="middle"
        font-family="Arial, sans-serif"
        font-size="28"
        font-weight="700"
        fill="#fffaf2"
      >${label}</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function normalize(text) {
  return text.toLowerCase().trim();
}

function flattenSites() {
  return data.categories.flatMap((category) =>
    category.sites.map((site) => ({
      ...site,
      categoryId: category.id,
      categoryTitle: category.title,
      eyebrow: category.eyebrow,
      featured: data.featured.includes(site.url)
    }))
  );
}

function getCurrentCategory() {
  return data.categories.find((category) => category.id === state.category) || null;
}

function filterSites() {
  const allSites = flattenSites();
  const query = normalize(state.query);

  return allSites.filter((site) => {
    const inCategory = state.category === "all" || site.categoryId === state.category;
    if (!inCategory) {
      return false;
    }

    if (!query) {
      return true;
    }

    const haystack = normalize(
      [
        site.name,
        site.description,
        site.categoryTitle,
        site.eyebrow,
        ...(site.tags || []),
        getDomain(site.url)
      ].join(" ")
    );

    return haystack.includes(query);
  });
}

function createTag(text) {
  const tag = document.createElement("span");
  tag.textContent = text;
  return tag;
}

function createSiteCard(site, isFeatured = site.featured) {
  const fragment = cardTemplate.content.cloneNode(true);
  const link = fragment.querySelector(".site-card__link");
  const icon = fragment.querySelector(".site-card__icon");
  const title = fragment.querySelector(".site-card__title");
  const domain = fragment.querySelector(".site-card__domain");
  const badge = fragment.querySelector(".site-card__badge");
  const description = fragment.querySelector(".site-card__desc");
  const tags = fragment.querySelector(".site-card__tags");

  link.href = site.url;
  icon.src = getFavicon(site.url);
  icon.alt = `${site.name} icon`;
  icon.addEventListener("error", () => {
    icon.src = getFallbackIcon(site.name);
  }, { once: true });
  title.textContent = site.name;
  domain.textContent = getDomain(site.url);
  description.textContent = site.description;
  badge.textContent = isFeatured ? "精选" : "直达";
  badge.classList.toggle("is-featured", isFeatured);

  (site.tags || []).slice(0, 4).forEach((tagText) => {
    tags.appendChild(createTag(tagText));
  });

  return fragment;
}

function renderChips() {
  const entries = [
    { id: "all", title: "全部" },
    ...data.categories.map((category) => ({
      id: category.id,
      title: category.navTitle || category.title
    }))
  ];

  chipsRoot.innerHTML = "";

  entries.forEach((entry) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = entry.title;
    button.classList.toggle("is-active", state.category === entry.id);
    button.addEventListener("click", () => {
      state.category = entry.id;
      render();
    });
    chipsRoot.appendChild(button);
  });
}

function getFeaturedSites(filteredSites) {
  const currentCategory = getCurrentCategory();
  const preferredUrls =
    currentCategory?.featured ||
    (state.category === "all" ? data.featured : []);
  const preferredSet = new Set(preferredUrls);

  const featuredSites = filteredSites
    .filter((site) => preferredSet.has(site.url))
    .sort((a, b) => preferredUrls.indexOf(a.url) - preferredUrls.indexOf(b.url));

  if (featuredSites.length) {
    return featuredSites;
  }

  const fallbackLimit = state.category === "all" ? 8 : 4;
  return filteredSites.slice(0, fallbackLimit);
}

function renderFeatured(filteredSites) {
  const featuredSites = getFeaturedSites(filteredSites);

  featuredGrid.innerHTML = "";

  if (!featuredSites.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "当前筛选下没有匹配到精选站点。";
    featuredGrid.appendChild(empty);
    return new Set();
  }

  featuredSites.forEach((site) => {
    featuredGrid.appendChild(createSiteCard(site, true));
  });

  return new Set(featuredSites.map((site) => site.url));
}

function renderCategories(filteredSites, featuredUrls) {
  categoriesGrid.innerHTML = "";

  const byCategory = new Map();
  filteredSites.forEach((site) => {
    if (featuredUrls.has(site.url)) {
      return;
    }

    if (!byCategory.has(site.categoryId)) {
      byCategory.set(site.categoryId, []);
    }
    byCategory.get(site.categoryId).push(site);
  });

  const visibleCategories = data.categories.filter((category) => byCategory.has(category.id));

  if (!visibleCategories.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "没有找到匹配结果，换个关键词试试。";
    categoriesGrid.appendChild(empty);
    return;
  }

  visibleCategories.forEach((category) => {
    const fragment = categoryTemplate.content.cloneNode(true);
    const panel = fragment.querySelector(".category-panel");
    const eyebrow = fragment.querySelector(".category-panel__eyebrow");
    const title = fragment.querySelector(".category-panel__title");
    const count = fragment.querySelector(".category-panel__count");
    const description = fragment.querySelector(".category-panel__desc");
    const list = fragment.querySelector(".category-panel__list");
    const sites = byCategory.get(category.id);

    panel.id = category.id;
    panel.dataset.category = category.id;
    eyebrow.textContent = category.eyebrow;
    title.textContent = category.title;
    count.textContent = `${sites.length}`;
    description.textContent = category.description || "";

    sites.forEach((site) => {
      list.appendChild(createSiteCard(site, false));
    });

    categoriesGrid.appendChild(fragment);
  });
}

function renderStats() {
  const totalSites = flattenSites().length;
  totalSitesNode.textContent = totalSites;
  featuredCountNode.textContent = data.featured.length;
  categoryCountNode.textContent = data.categories.length;
}

function render() {
  const filteredSites = filterSites();
  renderStats();
  renderChips();
  const featuredUrls = renderFeatured(filteredSites);
  renderCategories(filteredSites, featuredUrls);
}

searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  render();
});

render();
