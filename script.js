// ==================== Global State ====================
let festivalsData = [];
let currentLanguage = localStorage.getItem('language') || 'en';
let currentTheme = localStorage.getItem('theme') || 'light';
let currentFilters = {
    country: localStorage.getItem('filterCountry') || 'all',
    month: localStorage.getItem('filterMonth') || 'all',
    search: ''
};

// Store country mapping to handle language switches
let countryMapping = {};

// ==================== Month Names ====================
const monthNames = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 
         'July', 'August', 'September', 'October', 'November', 'December'],
    zh: ['一月', '二月', '三月', '四月', '五月', '六月',
         '七月', '八月', '九月', '十月', '十一月', '十二月']
};

// ==================== Initialization ====================
document.addEventListener('DOMContentLoaded', async () => {
    // Load saved preferences
    applyTheme(currentTheme);
    applyLanguage(currentLanguage);
    
    // Setup event listeners
    setupEventListeners();
    
    // Load festival data
    await loadFestivals();
    
    // Apply saved filters
    document.getElementById('countryFilter').value = currentFilters.country;
    document.getElementById('monthFilter').value = currentFilters.month;
    
    // Render calendar
    renderCalendar();
});

// ==================== Load Festivals ====================
async function loadFestivals() {
    try {
        const response = await fetch('festivals.json');
        festivalsData = await response.json();
        populateCountryFilter();
    } catch (error) {
        console.error('Error loading festivals:', error);
        document.getElementById('calendarGrid').innerHTML = 
            '<p class="no-results">Failed to load festivals. Please refresh the page.</p>';
    }
}

// ==================== Event Listeners ====================
function setupEventListeners() {
    // Language toggle
    document.getElementById('languageToggle').addEventListener('click', toggleLanguage);
    
    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    
    // Filters
    document.getElementById('countryFilter').addEventListener('change', handleCountryFilter);
    document.getElementById('monthFilter').addEventListener('change', handleMonthFilter);
    document.getElementById('searchInput').addEventListener('input', handleSearch);
    
    // Detail panel
    document.getElementById('closeDetailBtn').addEventListener('click', closeDetailPanel);
    document.querySelector('.detail-panel-overlay').addEventListener('click', closeDetailPanel);
}

// ==================== Language Functions ====================
function toggleLanguage() {
    // Store the currently selected country in old language
    const oldCountry = currentFilters.country;
    
    currentLanguage = currentLanguage === 'en' ? 'zh' : 'en';
    localStorage.setItem('language', currentLanguage);
    applyLanguage(currentLanguage);
    
    // Map the country to new language
    if (oldCountry !== 'all') {
        const oldLang = currentLanguage === 'en' ? 'zh' : 'en';
        const festival = festivalsData.find(f => f.country[oldLang] === oldCountry);
        if (festival) {
            currentFilters.country = festival.country[currentLanguage];
        } else {
            currentFilters.country = 'all';
        }
    }
    
    populateCountryFilter();
    renderCalendar();
}

function applyLanguage(lang) {
    const langBtn = document.getElementById('languageToggle');
    langBtn.querySelector('.lang-text').textContent = lang === 'en' ? 'EN' : '中文';
    
    // Update all elements with data-en and data-zh attributes
    document.querySelectorAll('[data-en]').forEach(el => {
        if (el.tagName === 'INPUT') {
            el.placeholder = el.getAttribute(`data-placeholder-${lang}`);
        } else if (el.tagName === 'OPTION') {
            el.textContent = el.getAttribute(`data-${lang}`);
        } else {
            el.textContent = el.getAttribute(`data-${lang}`);
        }
    });
}

// ==================== Theme Functions ====================
function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', currentTheme);
    applyTheme(currentTheme);
}

function applyTheme(theme) {
    const body = document.body;
    const themeIcon = document.querySelector('.theme-icon');
    
    if (theme === 'dark') {
        body.classList.add('dark-theme');
        themeIcon.textContent = '🌙';
    } else {
        body.classList.remove('dark-theme');
        themeIcon.textContent = '☀️';
    }
}

// ==================== Filter Functions ====================
function populateCountryFilter() {
    const countries = [...new Set(festivalsData.map(f => f.country[currentLanguage]))].sort();
    const countryFilter = document.getElementById('countryFilter');
    
    // Keep the "All Countries" option
    const allOption = countryFilter.querySelector('option[value="all"]');
    countryFilter.innerHTML = '';
    countryFilter.appendChild(allOption);
    
    // Add country options
    countries.forEach(country => {
        const option = document.createElement('option');
        option.value = country;
        option.textContent = country;
        countryFilter.appendChild(option);
    });
    
    // Restore selected value
    countryFilter.value = currentFilters.country;
}

function handleCountryFilter(e) {
    currentFilters.country = e.target.value;
    localStorage.setItem('filterCountry', currentFilters.country);
    renderCalendar();
}

function handleMonthFilter(e) {
    currentFilters.month = e.target.value;
    localStorage.setItem('filterMonth', currentFilters.month);
    renderCalendar();
}

function handleSearch(e) {
    currentFilters.search = e.target.value.toLowerCase();
    renderCalendar();
}

// ==================== Filter Logic ====================
function filterFestivals() {
    return festivalsData.filter(festival => {
        // Country filter
        if (currentFilters.country !== 'all' && 
            festival.country[currentLanguage] !== currentFilters.country) {
            return false;
        }
        
        // Month filter
        if (currentFilters.month !== 'all' && 
            festival.month !== parseInt(currentFilters.month)) {
            return false;
        }
        
        // Search filter
        if (currentFilters.search) {
            const searchLower = currentFilters.search;
            const nameMatch = festival.name[currentLanguage].toLowerCase().includes(searchLower);
            const countryMatch = festival.country[currentLanguage].toLowerCase().includes(searchLower);
            const descMatch = festival.description[currentLanguage].toLowerCase().includes(searchLower);
            
            if (!nameMatch && !countryMatch && !descMatch) {
                return false;
            }
        }
        
        return true;
    });
}

// ==================== Render Calendar ====================
function renderCalendar() {
    const calendarGrid = document.getElementById('calendarGrid');
    const filteredFestivals = filterFestivals();
    
    if (filteredFestivals.length === 0) {
        calendarGrid.innerHTML = currentLanguage === 'en' 
            ? '<p class="no-results">No festivals found matching your criteria.</p>'
            : '<p class="no-results">未找到符合条件的节日。</p>';
        return;
    }
    
    // Group festivals by month
    const festivalsByMonth = {};
    filteredFestivals.forEach(festival => {
        if (!festivalsByMonth[festival.month]) {
            festivalsByMonth[festival.month] = [];
        }
        festivalsByMonth[festival.month].push(festival);
    });
    
    // Render each month section
    calendarGrid.innerHTML = '';
    for (let month = 1; month <= 12; month++) {
        if (festivalsByMonth[month]) {
            const monthSection = createMonthSection(month, festivalsByMonth[month]);
            calendarGrid.appendChild(monthSection);
        }
    }
}

function createMonthSection(month, festivals) {
    const section = document.createElement('div');
    section.className = 'month-section';
    
    const header = document.createElement('h2');
    header.className = 'month-header';
    header.textContent = monthNames[currentLanguage][month - 1];
    
    const cardsContainer = document.createElement('div');
    cardsContainer.className = 'festival-cards';
    
    festivals.forEach(festival => {
        const card = createFestivalCard(festival);
        cardsContainer.appendChild(card);
    });
    
    section.appendChild(header);
    section.appendChild(cardsContainer);
    
    return section;
}

function createFestivalCard(festival) {
    const card = document.createElement('div');
    card.className = 'festival-card';
    card.onclick = () => openDetailPanel(festival);
    
    const img = document.createElement('img');
    img.className = 'festival-card-image';
    img.src = festival.image;
    img.alt = festival.name[currentLanguage];
    img.loading = 'lazy';
    
    const content = document.createElement('div');
    content.className = 'festival-card-content';
    
    const title = document.createElement('h3');
    title.className = 'festival-card-title';
    title.textContent = festival.name[currentLanguage];
    
    const country = document.createElement('p');
    country.className = 'festival-card-country';
    country.textContent = festival.country[currentLanguage];
    
    const tooltip = document.createElement('div');
    tooltip.className = 'festival-card-tooltip';
    tooltip.textContent = festival.country[currentLanguage];
    
    content.appendChild(title);
    content.appendChild(country);
    card.appendChild(img);
    card.appendChild(content);
    card.appendChild(tooltip);
    
    return card;
}

// ==================== Detail Panel ====================
function openDetailPanel(festival) {
    const panel = document.getElementById('detailPanel');
    const detailImage = document.getElementById('detailImage');
    const detailName = document.getElementById('detailName');
    const detailCountry = document.getElementById('detailCountry');
    const detailDescription = document.getElementById('detailDescription');
    
    detailImage.src = festival.image;
    detailImage.alt = festival.name[currentLanguage];
    detailName.textContent = festival.name[currentLanguage];
    detailCountry.textContent = festival.country[currentLanguage];
    detailDescription.textContent = festival.description[currentLanguage];
    
    panel.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Trigger confetti animation
    startConfetti();
}

function closeDetailPanel() {
    const panel = document.getElementById('detailPanel');
    panel.classList.remove('active');
    document.body.style.overflow = '';
    
    // Stop confetti
    stopConfetti();
}

// ==================== Confetti Animation ====================
let confettiInterval = null;
let confettiParticles = [];

function startConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    // Create confetti particles
    confettiParticles = [];
    for (let i = 0; i < 50; i++) {
        confettiParticles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            size: Math.random() * 8 + 4,
            speedY: Math.random() * 3 + 2,
            speedX: Math.random() * 2 - 1,
            color: `hsl(${Math.random() * 360}, 70%, 60%)`
        });
    }
    
    // Animate confetti
    confettiInterval = setInterval(() => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        confettiParticles.forEach(particle => {
            ctx.fillStyle = particle.color;
            ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
            
            particle.y += particle.speedY;
            particle.x += particle.speedX;
            
            // Reset particle when it goes off screen
            if (particle.y > canvas.height) {
                particle.y = -particle.size;
                particle.x = Math.random() * canvas.width;
            }
        });
    }, 30);
    
    // Auto-stop after 3 seconds
    setTimeout(() => {
        stopConfetti();
    }, 3000);
}

function stopConfetti() {
    if (confettiInterval) {
        clearInterval(confettiInterval);
        confettiInterval = null;
    }
    
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// ==================== Keyboard Navigation ====================
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeDetailPanel();
    }
});
