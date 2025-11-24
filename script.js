const calendarEl = document.getElementById("calendar");
const monthTemplate = document.getElementById("monthTemplate");
const cardTemplate = document.getElementById("festivalCardTemplate");
const searchInput = document.getElementById("searchInput");
const countryFilter = document.getElementById("countryFilter");
const monthFilter = document.getElementById("monthFilter");
const langToggle = document.getElementById("langToggle");
const themeToggle = document.getElementById("themeToggle");
const detailPanel = document.getElementById("detailPanel");
const closePanelButton = document.getElementById("closePanel");
const detailName = document.getElementById("detailName");
const detailNameCn = document.getElementById("detailNameCn");
const detailCountry = document.getElementById("detailCountry");
const detailDescription = document.getElementById("detailDescription");
const detailImage = document.getElementById("detailImage");

const storageKey = "festival-calendar-preferences";
const monthSections = new Map();
const months = Array.from({ length: 12 }, (_, index) => index + 1);

const translations = {
  en: {
    tagline: "Explore traditions by month",
    title: "World Festival Calendar",
    searchLabel: "Search",
    searchPlaceholder: "Search festivals",
    countryLabel: "Country",
    allCountries: "All Countries",
    monthLabel: "Month",
    allMonths: "All Months",
    emptyMonth: "No festivals this month",
    countZero: "No festivals",
    countOne: "1 festival",
    countMany: "{count} festivals"
  },
  zh: {
    tagline: "按月份探索世界文化",
    title: "世界节庆日历",
    searchLabel: "搜索",
    searchPlaceholder: "输入节庆或关键字",
    countryLabel: "国家",
    allCountries: "所有国家",
    monthLabel: "月份",
    allMonths: "全部月份",
    emptyMonth: "本月暂无节庆",
    countZero: "暂无节庆",
    countOne: "1 个节庆",
    countMany: "{count} 个节庆"
  }
};

const monthNames = {
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ],
  zh: ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"]
};

const countryNamesZh = {
  China: "中国",
  Italy: "意大利",
  India: "印度",
  Thailand: "泰国",
  Mexico: "墨西哥",
  Peru: "秘鲁",
  Japan: "日本",
  "United Kingdom": "英国",
  Germany: "德国",
  Scotland: "苏格兰"
};

const state = {
  language: "en",
  theme: "light",
  filters: {
    country: "all",
    month: "all",
    search: ""
  },
  festivals: [],
  countries: []
};

init();

function init() {
  hydrateFromStorage();
  applyTheme();
  updateLanguageToggle();
  attachEventListeners();
  loadFestivals();
}

function hydrateFromStorage() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved) return;
    state.language = saved.language || state.language;
    state.theme = saved.theme || state.theme;
    state.filters = { ...state.filters, ...saved.filters };
    searchInput.value = state.filters.search || "";
  } catch (error) {
    console.warn("Unable to load saved preferences", error);
  }
}

function persistSettings() {
  const payload = {
    language: state.language,
    theme: state.theme,
    filters: state.filters
  };
  localStorage.setItem(storageKey, JSON.stringify(payload));
}

async function loadFestivals() {
  try {
    const response = await fetch("festivals.json");
    if (!response.ok) {
      throw new Error("Unable to load data");
    }
    state.festivals = await response.json();
    state.countries = Array.from(new Set(state.festivals.map((f) => f.country))).sort();
    buildMonthColumns();
    renderCountryOptions();
    renderMonthFilterOptions();
    applyTranslations();
    renderCalendar();
  } catch (error) {
    console.error(error);
    calendarEl.textContent = "Failed to load festivals.";
  }
}

function attachEventListeners() {
  searchInput.addEventListener("input", (event) => {
    state.filters.search = event.target.value.trim();
    persistSettings();
    renderCalendar();
  });

  countryFilter.addEventListener("change", (event) => {
    state.filters.country = event.target.value;
    persistSettings();
    renderCalendar();
  });

  monthFilter.addEventListener("change", (event) => {
    state.filters.month = event.target.value;
    persistSettings();
    renderCalendar();
  });

  langToggle.addEventListener("click", () => {
    const nextLanguage = state.language === "en" ? "zh" : "en";
    state.language = nextLanguage;
    updateLanguageToggle();
    applyTranslations();
    renderCalendar();
    persistSettings();
  });

  themeToggle.addEventListener("change", (event) => {
    state.theme = event.target.checked ? "dark" : "light";
    applyTheme();
    persistSettings();
  });

  closePanelButton.addEventListener("click", closeDetailPanel);
  detailPanel.addEventListener("click", (event) => {
    if (event.target === detailPanel) {
      closeDetailPanel();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && detailPanel.getAttribute("aria-hidden") === "false") {
      closeDetailPanel();
    }
  });
}

function applyTheme() {
  document.body.dataset.theme = state.theme;
  themeToggle.checked = state.theme === "dark";
}

function updateLanguageToggle() {
  langToggle.textContent = state.language === "en" ? "中文" : "EN";
  langToggle.setAttribute("aria-pressed", String(state.language === "zh"));
}

function applyTranslations() {
  const dict = translations[state.language];
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (dict[key]) {
      element.textContent = dict[key];
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    const key = element.dataset.i18nPlaceholder;
    if (dict[key]) {
      element.setAttribute("placeholder", dict[key]);
    }
  });

  renderCountryOptions();
  renderMonthFilterOptions();
  updateMonthNames();
}

function buildMonthColumns() {
  calendarEl.innerHTML = "";
  monthSections.clear();

  months.forEach((monthNumber) => {
    const fragment = monthTemplate.content.cloneNode(true);
    const monthElement = fragment.querySelector(".month");
    const nameElement = fragment.querySelector(".month__name");
    const countElement = fragment.querySelector(".month__count");
    const gridElement = fragment.querySelector(".month__grid");

    monthElement.dataset.month = String(monthNumber);
    nameElement.textContent = getMonthName(monthNumber);
    countElement.textContent = translations[state.language].countZero;

    calendarEl.appendChild(fragment);
    monthSections.set(monthNumber, {
      monthElement,
      nameElement,
      countElement,
      gridElement
    });
  });
}

function renderCalendar() {
  if (!state.festivals.length) return;
  const filtered = state.festivals.filter(matchesFilters);

  months.forEach((monthNumber) => {
    const section = monthSections.get(monthNumber);
    if (!section) return;

    const monthFestivals = filtered.filter((festival) => festival.month === monthNumber);
    section.gridElement.innerHTML = "";

    if (monthFestivals.length === 0) {
      const empty = document.createElement("div");
      empty.className = "month__empty";
      empty.textContent = translations[state.language].emptyMonth;
      section.gridElement.appendChild(empty);
    } else {
      monthFestivals.forEach((festival) => {
        section.gridElement.appendChild(createFestivalCard(festival));
      });
    }

    section.countElement.textContent = formatCountLabel(monthFestivals.length);
    const shouldShow =
      state.filters.month === "all" || Number(state.filters.month) === monthNumber;
    section.monthElement.style.display = shouldShow ? "" : "none";
  });
}

function matchesFilters(festival) {
  const { country, month, search } = state.filters;
  const searchText = search.toLowerCase();
  const matchesCountry = country === "all" || festival.country === country;
  const matchesMonth = month === "all" || festival.month === Number(month);
  const searchTarget = [
    festival.name.en,
    festival.name.zh,
    festival.country,
    festival.description.en,
    festival.description.zh,
    ...(festival.keywords || [])
  ]
    .join(" ")
    .toLowerCase();
  const matchesSearch = !searchText || searchTarget.includes(searchText);
  return matchesCountry && matchesMonth && matchesSearch;
}

function createFestivalCard(festival) {
  const fragment = cardTemplate.content.cloneNode(true);
  const button = fragment.querySelector(".festival-card");
  const img = fragment.querySelector(".festival-card__image");
  const name = fragment.querySelector(".festival-card__name");
  const tooltip = fragment.querySelector(".festival-card__tooltip");

  img.src = festival.image;
  img.alt = festival.name.en;
  name.textContent = state.language === "en" ? festival.name.en : festival.name.zh;
  tooltip.textContent = `${festival.flag || ""} ${festival.country}`.trim();

  button.addEventListener("click", () => openDetailPanel(festival));
  return fragment;
}

function openDetailPanel(festival) {
  detailName.textContent = festival.name.en;
  detailNameCn.textContent = festival.name.zh;
  detailCountry.textContent = `${festival.flag ? festival.flag + " " : ""}${getCountryLabel(
    festival.country
  )}`;
  detailDescription.textContent = festival.description[state.language];
  detailImage.src = festival.image;
  detailImage.alt = festival.name.en;
  detailPanel.setAttribute("aria-hidden", "false");
}

function closeDetailPanel() {
  detailPanel.setAttribute("aria-hidden", "true");
}

function formatCountLabel(count) {
  const dict = translations[state.language];
  if (count === 0) return dict.countZero;
  if (count === 1) return dict.countOne;
  return dict.countMany.replace("{count}", String(count));
}

function renderCountryOptions() {
  const currentValue = state.filters.country;
  countryFilter.innerHTML = "";

  const defaultOption = document.createElement("option");
  defaultOption.value = "all";
  defaultOption.textContent = translations[state.language].allCountries;
  countryFilter.appendChild(defaultOption);

  state.countries.forEach((country) => {
    const option = document.createElement("option");
    option.value = country;
    option.textContent = getCountryLabel(country);
    countryFilter.appendChild(option);
  });

  countryFilter.value = currentValue;
  if (countryFilter.value !== currentValue) {
    countryFilter.value = "all";
    state.filters.country = "all";
  }
}

function renderMonthFilterOptions() {
  const currentValue = state.filters.month;
  monthFilter.innerHTML = "";

  const defaultOption = document.createElement("option");
  defaultOption.value = "all";
  defaultOption.textContent = translations[state.language].allMonths;
  monthFilter.appendChild(defaultOption);

  months.forEach((monthNumber) => {
    const option = document.createElement("option");
    option.value = String(monthNumber);
    option.textContent = getMonthName(monthNumber);
    monthFilter.appendChild(option);
  });

  monthFilter.value = currentValue;
  if (monthFilter.value !== currentValue) {
    monthFilter.value = "all";
    state.filters.month = "all";
  }
}

function getMonthName(monthNumber) {
  return monthNames[state.language][monthNumber - 1];
}

function updateMonthNames() {
  months.forEach((monthNumber) => {
    const section = monthSections.get(monthNumber);
    if (!section) return;
    section.nameElement.textContent = getMonthName(monthNumber);
  });
}

function getCountryLabel(country) {
  if (state.language === "zh") {
    return countryNamesZh[country] || country;
  }
  return country;
}
