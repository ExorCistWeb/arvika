initCatalogPage();

function initCatalogPage() {
    initCatalogProductSliders();
    initCatalogFilterAccordions();
    initCatalogFilters();
}

function initCatalogProductSliders() {
    var sliders = document.querySelectorAll('.catalog_product_slider');

    if (!sliders.length || typeof Swiper === 'undefined') return;

    sliders.forEach(function(slider) {
        var card = slider.closest('.catalog_product_card');
        var prev = card ? card.querySelector('.catalog_slider_prev') : null;
        var next = card ? card.querySelector('.catalog_slider_next') : null;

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

function initCatalogFilterAccordions() {
    var groups = document.querySelectorAll('.catalog_filter_group');

    groups.forEach(function(group) {
        var button = group.querySelector('.catalog_filter_group_btn');
        var body = group.querySelector('.catalog_filter_group_body');

        if (!button || !body) return;

        var setHeight = function() {
            if (group.classList.contains('is_open')) {
                body.style.maxHeight = body.scrollHeight + 'px';
                button.setAttribute('aria-expanded', 'true');
            } else {
                body.style.maxHeight = null;
                button.setAttribute('aria-expanded', 'false');
            }
        };

        button.addEventListener('click', function() {
            group.classList.toggle('is_open');
            setHeight();
        });

        setHeight();
    });

    window.addEventListener('resize', function() {
        groups.forEach(function(group) {
            var body = group.querySelector('.catalog_filter_group_body');
            if (body && group.classList.contains('is_open')) {
                body.style.maxHeight = body.scrollHeight + 'px';
            }
        });
    });
}

function initCatalogFilters() {
    var page = document.querySelector('[data-catalog-page]');
    var form = document.querySelector('[data-catalog-filter-form]');
    var productsRoot = document.querySelector('[data-catalog-products]');
    var chipsRoot = document.querySelector('[data-catalog-active-filters]');
    var emptyMessage = document.querySelector('[data-catalog-empty]');
    var clearButton = document.querySelector('[data-catalog-clear]');
    var applyButton = document.querySelector('[data-catalog-apply]');
    var toggleButton = document.querySelector('[data-catalog-filter-toggle]');
    var closeButton = document.querySelector('[data-catalog-filter-close]');
    var loadMoreButton = document.querySelector('[data-catalog-load-more]');
    var quickFilters = Array.prototype.slice.call(document.querySelectorAll('.catalog_quick_filter'));

    if (!page || !form || !productsRoot || !chipsRoot) return;

    var products = Array.prototype.slice.call(productsRoot.querySelectorAll('[data-product-card]'));
    var defaultMin = 100;
    var defaultMax = 12000;
    var priceMinInput = form.querySelector('[data-price-min]');
    var priceMaxInput = form.querySelector('[data-price-max]');
    var visibleLimit = getInitialLimit();

    function getInitialLimit() {
        return window.matchMedia('(max-width: 768px)').matches ? 8 : 12;
    }

    function openFilters() {
        page.classList.add('is_filters_open');
        document.body.style.overflow = 'hidden';
    }

    function closeFilters() {
        page.classList.remove('is_filters_open');
        document.body.style.overflow = '';
    }

    function closeQuickMenus(except) {
        quickFilters.forEach(function(filter) {
            if (except && filter === except) return;
            filter.classList.remove('is_open');
        });
    }

    function getCheckedFilters() {
        var grouped = {};
        var checked = form.querySelectorAll('input[type="checkbox"][data-filter]:checked');

        checked.forEach(function(input) {
            var filter = input.getAttribute('data-filter');
            if (!grouped[filter]) grouped[filter] = [];
            grouped[filter].push(input.value);
        });

        return grouped;
    }

    function getPriceRange() {
        var min = Number(priceMinInput ? priceMinInput.value : defaultMin) || defaultMin;
        var max = Number(priceMaxInput ? priceMaxInput.value : defaultMax) || defaultMax;

        if (min > max) {
            var tmp = min;
            min = max;
            max = tmp;
        }

        return { min: min, max: max };
    }

    function productMatches(product, grouped, priceRange) {
        var price = Number(product.getAttribute('data-price')) || 0;

        if (price < priceRange.min || price > priceRange.max) return false;

        return Object.keys(grouped).every(function(filterName) {
            var selectedValues = grouped[filterName];
            var productValues = (product.getAttribute('data-' + filterName) || '').split(' ').filter(Boolean);

            return selectedValues.some(function(value) {
                return productValues.indexOf(value) !== -1;
            });
        });
    }

    function priceWasChanged() {
        var range = getPriceRange();
        return range.min !== defaultMin || range.max !== defaultMax;
    }

    function renderChips() {
        chipsRoot.innerHTML = '';

        if (priceWasChanged()) {
            var range = getPriceRange();
            addChip('price', '', 'Цена: ' + range.min + '–' + range.max + ' ₽');
        }

        var checked = form.querySelectorAll('input[type="checkbox"][data-filter]:checked');

        checked.forEach(function(input) {
            addChip(input.getAttribute('data-filter'), input.value, input.getAttribute('data-label') || input.value);
        });
    }

    function addChip(filter, value, label) {
        var chip = document.createElement('span');
        chip.className = 'catalog_filter_chip';
        chip.innerHTML = '<span>' + label + '</span><button type="button" aria-label="Убрать фильтр ' + label + '"></button>';

        chip.querySelector('button').addEventListener('click', function() {
            if (filter === 'price') {
                if (priceMinInput) priceMinInput.value = defaultMin;
                if (priceMaxInput) priceMaxInput.value = defaultMax;
            } else {
                var input = form.querySelector('input[data-filter="' + filter + '"][value="' + value + '"]');
                if (input) input.checked = false;
            }

            visibleLimit = getInitialLimit();
            updateCatalog();
        });

        chipsRoot.appendChild(chip);
    }

    function updateQuickFilters() {
        var grouped = getCheckedFilters();
        var range = getPriceRange();

        quickFilters.forEach(function(filter) {
            var filterName = filter.getAttribute('data-quick-filter');
            var isActive = false;

            if (filterName === 'price') {
                isActive = priceWasChanged();
            } else {
                isActive = !!(grouped[filterName] && grouped[filterName].length);
            }

            filter.classList.toggle('is_active', isActive);

            var options = filter.querySelectorAll('[data-filter-option]');
            options.forEach(function(option) {
                var optionFilter = option.getAttribute('data-filter-option');
                var optionValue = option.getAttribute('data-value');
                var input = form.querySelector('input[data-filter="' + optionFilter + '"][value="' + optionValue + '"]');
                option.classList.toggle('is_selected', !!(input && input.checked));
            });

            var priceOptions = filter.querySelectorAll('[data-price-range]');
            priceOptions.forEach(function(option) {
                var optionMin = Number(option.getAttribute('data-price-min-value')) || defaultMin;
                var optionMax = Number(option.getAttribute('data-price-max-value')) || defaultMax;
                option.classList.toggle('is_selected', optionMin === range.min && optionMax === range.max);
            });
        });
    }

    function updateProducts() {
        var grouped = getCheckedFilters();
        var priceRange = getPriceRange();
        var matched = [];

        products.forEach(function(product) {
            var isMatched = productMatches(product, grouped, priceRange);
            product.classList.toggle('is_hidden', !isMatched);
            product.classList.remove('is_limited_hidden');
            if (isMatched) matched.push(product);
        });

        matched.forEach(function(product, index) {
            product.classList.toggle('is_limited_hidden', index >= visibleLimit);
        });

        if (emptyMessage) emptyMessage.classList.toggle('is_visible', matched.length === 0);
        if (loadMoreButton) loadMoreButton.classList.toggle('is_hidden', matched.length <= visibleLimit);
    }

    function updateOpenAccordionHeights() {
        var openBodies = form.querySelectorAll('.catalog_filter_group.is_open .catalog_filter_group_body');
        openBodies.forEach(function(body) {
            body.style.maxHeight = body.scrollHeight + 'px';
        });
    }

    function updateCatalog() {
        renderChips();
        updateQuickFilters();
        updateProducts();
        updateOpenAccordionHeights();
    }

    form.addEventListener('change', function(event) {
        if (event.target.matches('input')) {
            visibleLimit = getInitialLimit();
            updateCatalog();
        }
    });

    form.addEventListener('input', function(event) {
        if (event.target.matches('[data-price-min], [data-price-max]')) {
            visibleLimit = getInitialLimit();
            updateCatalog();
        }
    });

    quickFilters.forEach(function(filter) {
        var toggle = filter.querySelector('[data-quick-toggle]');
        if (!toggle) return;

        toggle.addEventListener('click', function(event) {
            event.stopPropagation();
            var isOpen = filter.classList.contains('is_open');
            closeQuickMenus(filter);
            filter.classList.toggle('is_open', !isOpen);
        });

        filter.addEventListener('click', function(event) {
            var priceButton = event.target.closest('[data-price-range]');
            var optionButton = event.target.closest('[data-filter-option]');

            if (priceButton) {
                if (priceMinInput) priceMinInput.value = priceButton.getAttribute('data-price-min-value') || defaultMin;
                if (priceMaxInput) priceMaxInput.value = priceButton.getAttribute('data-price-max-value') || defaultMax;
                visibleLimit = getInitialLimit();
                updateCatalog();
                closeQuickMenus();
                return;
            }

            if (optionButton) {
                var filterName = optionButton.getAttribute('data-filter-option');
                var value = optionButton.getAttribute('data-value');
                var input = form.querySelector('input[data-filter="' + filterName + '"][value="' + value + '"]');

                if (input) {
                    input.checked = !input.checked;
                    visibleLimit = getInitialLimit();
                    updateCatalog();
                }
            }
        });
    });

    document.addEventListener('click', function(event) {
        if (!event.target.closest('.catalog_quick_filter')) {
            closeQuickMenus();
        }
    });

    if (clearButton) {
        clearButton.addEventListener('click', function() {
            form.reset();
            if (priceMinInput) priceMinInput.value = defaultMin;
            if (priceMaxInput) priceMaxInput.value = defaultMax;
            visibleLimit = getInitialLimit();
            updateCatalog();
        });
    }

    if (applyButton) {
        applyButton.addEventListener('click', function() {
            updateCatalog();
            closeFilters();
        });
    }

    if (toggleButton) toggleButton.addEventListener('click', openFilters);
    if (closeButton) closeButton.addEventListener('click', closeFilters);

    page.addEventListener('click', function(event) {
        if (event.target === page) closeFilters();
    });

    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeFilters();
            closeQuickMenus();
        }
    });

    if (loadMoreButton) {
        loadMoreButton.addEventListener('click', function() {
            visibleLimit += 6;
            updateCatalog();
        });
    }

    window.addEventListener('resize', function() {
        var nextLimit = getInitialLimit();
        if (visibleLimit < nextLimit) visibleLimit = nextLimit;
        updateCatalog();
    });

    updateCatalog();
}
