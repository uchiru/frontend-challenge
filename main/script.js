const API_KEY = 'live_NkfkwgsT5jyDaTq14WAYKqJ0EOJPTadssh4xMRuDVNc8xlJmRw4yhC1WgemOJoMs';
const grid = document.getElementById('cats-grid');
const loader = document.getElementById('loader');
let currentPage = 0;
let currentView = 'all'; 

async function fetchCats(page) {
    try {
        const response = await fetch(`https://api.thecatapi.com/v1/images/search?limit=15&page=${page}&order=DESC`, {
            headers: { 'x-api-key': API_KEY }
        });
        return await response.json();
    } catch (e) {
        console.error("Ошибка загрузки:", e);
        return [];
    }
}

function renderCat(cat, isFavorite) {
    const card = document.createElement('div');
    card.className = 'cat-card';
    
    card.innerHTML = `
        <img src="${cat.url}" class="cat-image" alt="cat">
        <button class="fav-btn ${isFavorite ? 'active' : ''}">
            <svg class="heart-icon" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 28.5L14.1 26.7C7.2 20.4 2.7 16.3 2.7 11.2C2.7 7.1 5.9 3.9 10 3.9C12.3 3.9 14.5 5 16 6.7C17.5 5 19.7 3.9 22 3.9C26.1 3.9 29.3 7.1 29.3 11.2C29.3 16.3 24.8 20.4 17.9 26.7L16 28.5Z"/>
            </svg>
        </button>
    `;

    const btn = card.querySelector('.fav-btn');
    btn.onclick = (e) => {
        e.stopPropagation(); 
        toggleFavorite(cat);
        btn.classList.toggle('active');
        
        if (currentView === 'fav' && !btn.classList.contains('active')) {
            card.remove();
        }
    };

    grid.appendChild(card);
}

function toggleFavorite(cat) {
    let favorites = JSON.parse(localStorage.getItem('favCats')) || [];
    const index = favorites.findIndex(f => f.id === cat.id);
    
    if (index === -1) {
        favorites.push(cat);
    } else {
        favorites.splice(index, 1);
    }
    localStorage.setItem('favCats', JSON.stringify(favorites));
}

async function init() {
    const cats = await fetchCats(0);
    const favorites = JSON.parse(localStorage.getItem('favCats')) || [];
    
    cats.forEach(cat => {
        const isFav = favorites.some(f => f.id === cat.id);
        renderCat(cat, isFav);
    });
}

document.getElementById('show-fav').onclick = function() {
    currentView = 'fav';
    document.getElementById('show-all').classList.remove('active');
    this.classList.add('active');
    
    loader.classList.add('hidden');
    
    grid.innerHTML = '';
    const favorites = JSON.parse(localStorage.getItem('favCats')) || [];
    favorites.forEach(cat => renderCat(cat, true));
};

document.getElementById('show-all').onclick = function() {
    currentView = 'all';
    document.getElementById('show-fav').classList.remove('active');
    this.classList.add('active');
    
    loader.classList.remove('hidden');
    
    grid.innerHTML = '';
    init();
};

init();

let isLoading = false;

const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && currentView === 'all' && !isLoading) {
        loadMoreCats();
    }
}, {
    rootMargin: '200px',
    threshold: 0.1
});

observer.observe(document.querySelector('#loader'));

async function loadMoreCats() {
    isLoading = true;
    currentPage++;
    
    const newCats = await fetchCats(currentPage);
    const favorites = JSON.parse(localStorage.getItem('favCats')) || [];
    
    if (newCats.length > 0) {
        newCats.forEach(cat => {
            const isFav = favorites.some(f => f.id === cat.id);
            renderCat(cat, isFav);
        });
    }
    
    isLoading = false;
}