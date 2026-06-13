(() => {
    const body = document.body;
    const depth = Number(body.dataset.depth || 0);
    const prefix = '../'.repeat(depth);
    const menuButton = document.querySelector('[data-menu-toggle]');
    const mobileNav = document.querySelector('[data-mobile-nav]');

    if (menuButton && mobileNav) {
        menuButton.addEventListener('click', () => {
            mobileNav.classList.toggle('is-open');
        });
    }

    const brokenImages = document.querySelectorAll('img');
    brokenImages.forEach((image) => {
        image.addEventListener('error', () => {
            image.style.opacity = '0';
        });
    });

    const carousel = document.querySelector('[data-hero-carousel]');
    if (carousel) {
        const slides = Array.from(carousel.querySelectorAll('[data-hero-slide]'));
        const dots = Array.from(carousel.querySelectorAll('[data-hero-dot]'));
        const prev = carousel.querySelector('[data-hero-prev]');
        const next = carousel.querySelector('[data-hero-next]');
        let current = 0;
        let timer = null;

        const activate = (index) => {
            if (!slides.length) {
                return;
            }
            current = (index + slides.length) % slides.length;
            slides.forEach((slide, slideIndex) => {
                slide.classList.toggle('is-active', slideIndex === current);
            });
            dots.forEach((dot, dotIndex) => {
                dot.classList.toggle('is-active', dotIndex === current);
            });
        };

        const start = () => {
            timer = window.setInterval(() => activate(current + 1), 5000);
        };

        const restart = () => {
            if (timer) {
                window.clearInterval(timer);
            }
            start();
        };

        prev?.addEventListener('click', () => {
            activate(current - 1);
            restart();
        });

        next?.addEventListener('click', () => {
            activate(current + 1);
            restart();
        });

        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                activate(index);
                restart();
            });
        });

        activate(0);
        start();
    }

    const localFilter = document.querySelector('[data-filter-input]');
    if (localFilter) {
        const cards = Array.from(document.querySelectorAll('[data-search-card]'));
        const grid = document.querySelector('[data-card-grid]') || cards[0]?.parentElement;
        const empty = document.createElement('div');
        empty.className = 'empty-state is-hidden';
        empty.textContent = '没有找到匹配影片';
        grid?.after(empty);

        localFilter.addEventListener('input', () => {
            const keyword = localFilter.value.trim().toLowerCase();
            let visible = 0;
            cards.forEach((card) => {
                const matched = !keyword || (card.dataset.search || '').toLowerCase().includes(keyword);
                card.classList.toggle('is-hidden', !matched);
                if (matched) {
                    visible += 1;
                }
            });
            empty.classList.toggle('is-hidden', visible !== 0);
        });
    }

    const globalSearch = document.querySelector('[data-global-search]');
    const searchPanel = document.querySelector('[data-search-panel]');

    const closeSearch = () => {
        searchPanel?.classList.remove('is-open');
    };

    const renderSearch = (keyword) => {
        if (!globalSearch || !searchPanel) {
            return;
        }
        const query = keyword.trim().toLowerCase();
        if (!query || !Array.isArray(window.SEARCH_DATA)) {
            searchPanel.innerHTML = '';
            closeSearch();
            return;
        }
        const results = window.SEARCH_DATA
            .filter((item) => item.search.toLowerCase().includes(query))
            .slice(0, 12);
        if (!results.length) {
            searchPanel.innerHTML = '<div class="empty-state">没有找到匹配影片</div>';
            searchPanel.classList.add('is-open');
            return;
        }
        searchPanel.innerHTML = results.map((item) => `
            <a class="search-result" href="${prefix}${item.url}">
                <img src="${prefix}${item.cover}" alt="${item.title}">
                <span>
                    <strong>${item.title}</strong>
                    <span>${item.year} · ${item.region} · ${item.category}</span>
                </span>
            </a>
        `).join('');
        searchPanel.classList.add('is-open');
    };

    globalSearch?.addEventListener('input', () => renderSearch(globalSearch.value));

    document.addEventListener('click', (event) => {
        const target = event.target;
        if (!target.closest?.('[data-global-search]') && !target.closest?.('[data-search-panel]')) {
            closeSearch();
        }
    });

    const players = Array.from(document.querySelectorAll('[data-player]'));
    players.forEach((box) => {
        const video = box.querySelector('video');
        const button = box.querySelector('[data-play-button]');
        const message = box.querySelector('[data-player-message]');
        const source = box.dataset.playerSource;
        let initialized = false;
        let hls = null;

        const showMessage = (text) => {
            if (!message) {
                return;
            }
            message.textContent = text;
            message.classList.add('is-visible');
        };

        const hideMessage = () => {
            if (message) {
                message.classList.remove('is-visible');
                message.textContent = '';
            }
        };

        const attachSource = () => {
            if (initialized) {
                return Promise.resolve();
            }
            initialized = true;
            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = source;
                return Promise.resolve();
            }
            if (window.Hls && window.Hls.isSupported()) {
                hls = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hls.loadSource(source);
                hls.attachMedia(video);
                hls.on(window.Hls.Events.ERROR, (_event, data) => {
                    if (data && data.fatal) {
                        showMessage('播放失败，请稍后重试');
                        if (hls) {
                            hls.destroy();
                            hls = null;
                        }
                    }
                });
                return Promise.resolve();
            }
            showMessage('当前浏览器暂不支持播放');
            return Promise.reject(new Error('unsupported'));
        };

        const play = () => {
            hideMessage();
            attachSource()
                .then(() => video.play())
                .then(() => {
                    box.classList.add('is-playing');
                })
                .catch(() => {
                    showMessage('播放失败，请稍后重试');
                    initialized = false;
                });
        };

        button?.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            play();
        });

        box.addEventListener('click', (event) => {
            if (event.target === video && initialized) {
                return;
            }
            if (!box.classList.contains('is-playing')) {
                play();
            }
        });

        video.addEventListener('play', () => {
            box.classList.add('is-playing');
        });
    });
})();
