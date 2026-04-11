document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('grid');
    const loader = document.getElementById('loader');
    const tabs = document.querySelectorAll('.tab');

    let allCats = []; 
    let favoriteCats = JSON.parse(localStorage.getItem('favoriteCats')) || [];
    let currentTab = 'all';
    let isLoading = false;

    const heartSVG = `
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
    `;

    init();

    function init() {
        setupTabs();
        setupInfiniteScroll();
        fetchCats();
    }

    function setupTabs() {
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));

                tab.classList.add('active');
                
                currentTab = tab.dataset.tab;
                
                grid.innerHTML = '';
                if (currentTab === 'all') {
                    renderCats(allCats);
                    loader.classList.add('visible');
                } else {
                    renderCats(favoriteCats);
                    loader.classList.remove('visible');
                }
            });
        });
    }

    async function fetchCats() {
        if (isLoading || currentTab === 'favorites') return;
        isLoading = true;
        loader.classList.add('visible');

        try {
            const response = await fetch('https://api.thecatapi.com/v1/images/search?limit=10');
            const data = await response.json();
            // console.log(data);
            allCats = [...allCats, ...data];

            
            if (currentTab === 'all') {
                renderCats(data, true);
            }
        } catch (error) {
            console.error('Ошибка при загрузке котиков:', error);
        } finally {
            isLoading = false;
        }
    }


    function renderCats(catsArray, append = false) {
        if (!append) grid.innerHTML = '';

        catsArray.forEach(cat => {
            const isLiked = favoriteCats.some(fav => fav.id === cat.id);
            
            const card = document.createElement('div');
            card.className = 'cat-card';
            
            card.innerHTML = `
                <img src="${cat.url}" alt="Cat" loading="lazy">
                <button class="like-btn ${isLiked ? 'liked' : ''}">
                    ${heartSVG}
                </button>
            `;

            const likeBtn = card.querySelector('.like-btn');
            likeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleFavorite(cat, likeBtn, card);
            });

            grid.appendChild(card);
        });
    }

    function toggleFavorite(cat, buttonElement, cardElement) {
        const index = favoriteCats.findIndex(fav => fav.id === cat.id);
        
        if (index > -1) {
            favoriteCats.splice(index, 1);
            buttonElement.classList.remove('liked');
            
            if (currentTab === 'favorites') {
                cardElement.remove();
            }
        } else {
            favoriteCats.push(cat);
            buttonElement.classList.add('liked');
        }
        
        localStorage.setItem('favoriteCats', JSON.stringify(favoriteCats));
    }

    function setupInfiniteScroll() {
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && currentTab === 'all' && !isLoading) {
                fetchCats();
            }
        }, {
            rootMargin: '100px'
        });

        observer.observe(loader);
    }
});