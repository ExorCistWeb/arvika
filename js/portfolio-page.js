initPortfolioPage();

function initPortfolioPage() {
    initPortfolioSliders();
    initPortfolioFilters();
}

function initPortfolioSliders() {
    const sliders = document.querySelectorAll('.portfolio_work_slider');

    if (!sliders.length || typeof Swiper === 'undefined') return;

    sliders.forEach((slider) => {
        const prev = slider.querySelector('.portfolio_slider_prev');
        const next = slider.querySelector('.portfolio_slider_next');

        new Swiper(slider, {
            loop: true,
            speed: 520,
            slidesPerView: 1,
            spaceBetween: 0,
            watchOverflow: true,
            navigation: {
                prevEl: prev,
                nextEl: next,
            },
        });
    });
}

function initPortfolioFilters() {
    const filtersRoot = document.querySelector('[data-portfolio-filters]');
    const grid = document.querySelector('[data-portfolio-grid]');
    const chipsRoot = document.querySelector('[data-active-filters]');
    const emptyMessage = document.querySelector('[data-portfolio-empty]');

    if (!filtersRoot || !grid || !chipsRoot) return;

    const dropdowns = [...filtersRoot.querySelectorAll('[data-filter-dropdown]')];
    const optionButtons = [...filtersRoot.querySelectorAll('[data-filter][data-value]')];
    const cards = [...grid.querySelectorAll('.portfolio_work_card')];
    const activeFilters = new Map();

    const getFilterId = (filter, value) => `${filter}:${value}`;

    const closeDropdowns = (exceptDropdown = null) => {
        dropdowns.forEach((dropdown) => {
            if (dropdown === exceptDropdown) return;

            dropdown.classList.remove('is_open');
            const button = dropdown.querySelector('.portfolio_filter_btn');
            if (button) button.setAttribute('aria-expanded', 'false');
        });
    };

    const getActiveByFilter = () => {
        const grouped = {};

        activeFilters.forEach((filterData) => {
            if (!grouped[filterData.filter]) grouped[filterData.filter] = [];
            grouped[filterData.filter].push(filterData.value);
        });

        return grouped;
    };

    const cardMatches = (card, groupedFilters) => {
        return Object.entries(groupedFilters).every(([filterName, selectedValues]) => {
            const cardValues = (card.dataset[filterName] || '').split(' ').filter(Boolean);
            return selectedValues.some((value) => cardValues.includes(value));
        });
    };

    const renderChips = () => {
        chipsRoot.innerHTML = '';

        activeFilters.forEach((filterData, id) => {
            const chip = document.createElement('span');
            chip.className = 'portfolio_filter_chip';
            chip.innerHTML = `<span>${filterData.label}</span><button type="button" aria-label="Убрать фильтр ${filterData.label}"></button>`;

            chip.querySelector('button').addEventListener('click', () => {
                activeFilters.delete(id);
                updateState();
            });

            chipsRoot.append(chip);
        });
    };

    const updateDropdownState = () => {
        dropdowns.forEach((dropdown) => {
            const options = [...dropdown.querySelectorAll('[data-filter][data-value]')];
            const hasSelected = options.some((option) => activeFilters.has(getFilterId(option.dataset.filter, option.dataset.value)));

            dropdown.classList.toggle('is_active', hasSelected);
        });

        optionButtons.forEach((button) => {
            button.classList.toggle('is_selected', activeFilters.has(getFilterId(button.dataset.filter, button.dataset.value)));
        });
    };

    const filterCards = () => {
        const groupedFilters = getActiveByFilter();
        const hasFilters = Object.keys(groupedFilters).length > 0;
        let visibleCount = 0;

        cards.forEach((card) => {
            const isVisible = !hasFilters || cardMatches(card, groupedFilters);

            card.classList.toggle('is_hidden', !isVisible);
            if (isVisible) visibleCount += 1;
        });

        if (emptyMessage) emptyMessage.classList.toggle('is_visible', visibleCount === 0);
    };

    const updateState = () => {
        renderChips();
        updateDropdownState();
        filterCards();
    };

    dropdowns.forEach((dropdown) => {
        const button = dropdown.querySelector('.portfolio_filter_btn');

        if (!button) return;

        button.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();

            const willOpen = !dropdown.classList.contains('is_open');

            closeDropdowns(dropdown);
            dropdown.classList.toggle('is_open', willOpen);
            button.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        });
    });

    optionButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const { filter, value, label } = button.dataset;
            const id = getFilterId(filter, value);

            if (activeFilters.has(id)) {
                activeFilters.delete(id);
            } else {
                activeFilters.set(id, { filter, value, label });
            }

            updateState();
        });
    });

    document.addEventListener('click', () => closeDropdowns());

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeDropdowns();
    });

    updateState();
}
