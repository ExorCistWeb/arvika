document.documentElement.classList.add('js-enabled');

initArvikaPage();

function initArvikaPage() {
    [
        initCatalogDropdown,
        initMobileHeader,
        initArvikaModal,
        initPriceCalculator,
        initFaqAccordion,
        initRevealAnimations,
        initFileUploads,
    ].forEach((initFunction) => {
        try {
            initFunction();
        } catch (error) {
            console.error(error);
        }
    });
}

function initCatalogDropdown() {
    const dropdowns = [...document.querySelectorAll('.catalog_dropdown')];

    if (!dropdowns.length) return;

    const closeCatalog = (catalog) => {
        const toggle = catalog.querySelector('.catalog_toggle');

        catalog.classList.remove('is_open');

        if (toggle) {
            toggle.setAttribute('aria-expanded', 'false');
        }
    };

    dropdowns.forEach((catalog) => {
        const toggle = catalog.querySelector('.catalog_toggle');

        if (!toggle) return;

        toggle.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();

            const isOpen = catalog.classList.contains('is_open');

            dropdowns.forEach((item) => {
                if (item !== catalog) closeCatalog(item);
            });

            if (isOpen) {
                closeCatalog(catalog);
            } else {
                catalog.classList.add('is_open');
                toggle.setAttribute('aria-expanded', 'true');
            }
        });
    });

    document.addEventListener('click', (event) => {
        dropdowns.forEach((catalog) => {
            if (!catalog.contains(event.target)) {
                closeCatalog(catalog);
            }
        });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;

        dropdowns.forEach(closeCatalog);
    });
}

function initMobileHeader() {
    const headers = [...document.querySelectorAll('header')];

    if (!headers.length) return;

    const closeAllMenus = () => {
        headers.forEach((header) => {
            const burger = header.querySelector('.header_burger');

            header.classList.remove('is_mobile_menu_open');

            if (burger) {
                burger.setAttribute('aria-expanded', 'false');
            }
        });

        document.body.classList.remove('is_menu_locked');
    };

    headers.forEach((header) => {
        const headerRow = header.querySelector('.header');
        const menu = header.querySelector('.header_menu');

        if (!headerRow || !menu) return;

        let burger = header.querySelector('.header_burger');

        if (!burger) {
            burger = document.createElement('button');
            burger.className = 'header_burger';
            burger.type = 'button';
            burger.setAttribute('aria-label', 'Открыть меню');
            burger.setAttribute('aria-expanded', 'false');
            burger.innerHTML = '<span></span><span></span><span></span>';
            headerRow.appendChild(burger);
        }

        burger.addEventListener('click', (event) => {
            event.preventDefault();

            const isOpen = header.classList.toggle('is_mobile_menu_open');

            burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            document.body.classList.toggle('is_menu_locked', isOpen);
        });

        menu.addEventListener('click', (event) => {
            const target = event.target.closest('a');

            if (!target) return;

            closeAllMenus();
        });
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 1280) {
            closeAllMenus();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeAllMenus();
        }
    });
}

function initArvikaModal() {
    const triggerWords = [
        'заказать замер',
        'получить условия',
        'получить коммерческое предложение',
        'запросить коммерческое предложение',
        'стать партнёром',
        'стать партнером',
        'обсудить сотрудничество',
        'загрузить проект',
        'отправить проект',
        'получить смету',
        'заказать потолок',
        'ответим'
    ];

    const questionWords = [
        'ответим',
        'вопрос',
        'обсудить сотрудничество',
        'загрузить проект',
        'отправить проект'
    ];

    const createModal = () => {
        const modal = document.createElement('div');

        modal.className = 'site_modal';
        modal.setAttribute('data-site-modal', '');
        modal.setAttribute('aria-hidden', 'true');
        modal.innerHTML = `
            <div class="site_modal_overlay" data-modal-close></div>
            <div class="site_modal_dialog" role="dialog" aria-modal="true" aria-labelledby="site-modal-title">
                <button class="site_modal_close" type="button" aria-label="Закрыть" data-modal-close></button>
                <h2 id="site-modal-title">Заказать замер</h2>
                <form class="site_modal_form" action="#" method="post">
                    <label class="site_modal_field">
                        <span>Ваше имя</span>
                        <input type="text" name="name" placeholder="Андрей">
                    </label>
                    <label class="site_modal_field">
                        <span>Ваш телефон</span>
                        <input type="tel" name="phone" placeholder="+79032548435">
                    </label>
                    <label class="site_modal_field site_modal_email_field">
                        <span>Ваш e-mail</span>
                        <input type="email" name="email">
                    </label>
                    <label class="site_modal_field site_modal_question_field">
                        <span>Ваш вопрос</span>
                        <textarea name="question" rows="1"></textarea>
                    </label>
                    <button class="site_modal_submit" type="submit">Отправить</button>
                    <p class="site_modal_policy">Нажимая на кнопку «Отправить», Вы подтверждаете, что ознакомлены с <a href="#">Пользовательским соглашением</a> и <a href="#">Политикой в области обработки и защиты персональных данных</a></p>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        return modal;
    };

    const modal = document.querySelector('[data-site-modal]') || createModal();
    const title = modal.querySelector('#site-modal-title');
    const closeButtons = modal.querySelectorAll('[data-modal-close]');
    const form = modal.querySelector('.site_modal_form');

    const openModal = (type = 'order') => {
        const isQuestion = type === 'question';

        modal.classList.toggle('is_question', isQuestion);
        title.textContent = isQuestion ? 'Задайте ваш вопрос' : 'Заказать замер';
        modal.classList.add('is_open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('is_modal_locked');

        window.setTimeout(() => {
            const firstInput = modal.querySelector('input, textarea');

            if (firstInput) firstInput.focus();
        }, 80);
    };

    const closeModal = () => {
        modal.classList.remove('is_open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('is_modal_locked');
    };

    const getText = (element) => element.textContent.trim().replace(/\s+/g, ' ').toLowerCase();

    const shouldOpenModal = (element) => {
        if (!element) return false;
        if (element.closest('.site_modal')) return false;
        if (element.closest('form') && element.type === 'submit') return false;
        if (element.matches('.catalog_toggle, .catalog_mobile_filter_toggle, .portfolio_filter_toggle, .faq_question')) return false;

        const text = getText(element);

        return triggerWords.some((word) => text.includes(word));
    };

    const getType = (element) => {
        const text = getText(element);

        return questionWords.some((word) => text.includes(word)) ? 'question' : 'order';
    };

    document.addEventListener('click', (event) => {
        const trigger = event.target.closest('a, button');

        if (!shouldOpenModal(trigger)) return;

        event.preventDefault();
        openModal(getType(trigger));
    });

    closeButtons.forEach((button) => {
        button.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modal.classList.contains('is_open')) {
            closeModal();
        }
    });

    if (form) {
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            closeModal();
        });
    }
}

function initPriceCalculator() {
    const calc = document.querySelector('[data-price-calc]');

    if (!calc) return;

    const tariffSelect = calc.querySelector('[data-calc-tariff]');
    const rangeInput = calc.querySelector('[data-calc-range]');
    const areaInput = calc.querySelector('[data-calc-area]');
    const result = calc.querySelector('[data-calc-result]');

    if (!tariffSelect || !rangeInput || !areaInput || !result) return;

    const formatPrice = (value) => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
    const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
    const roundToHundred = (value) => Math.round(value / 100) * 100;

    const calculatePrice = () => {
        const selectedTariff = tariffSelect.options[tariffSelect.selectedIndex];
        const base = Number(selectedTariff.dataset.base) || 0;
        const rate = Number(selectedTariff.dataset.rate) || 0;
        const coefficient = Number(selectedTariff.dataset.k) || 1;
        const minArea = Number(areaInput.min) || 10;
        const maxArea = Number(areaInput.max) || 150;
        const area = clamp(Number(areaInput.value) || minArea, minArea, maxArea);
        const price = roundToHundred((base + area * rate) * coefficient);

        areaInput.value = area;
        rangeInput.value = area;
        result.textContent = formatPrice(price);
    };

    rangeInput.addEventListener('input', () => {
        areaInput.value = rangeInput.value;
        calculatePrice();
    });

    areaInput.addEventListener('input', () => {
        const minArea = Number(areaInput.min) || 10;
        const maxArea = Number(areaInput.max) || 150;

        areaInput.value = clamp(Number(areaInput.value) || minArea, minArea, maxArea);
        rangeInput.value = areaInput.value;
        calculatePrice();
    });

    tariffSelect.addEventListener('change', calculatePrice);

    calc.addEventListener('submit', (event) => {
        event.preventDefault();
        calculatePrice();
    });

    calculatePrice();
}

function initFaqAccordion() {
    const accordion = document.querySelector('[data-accordion]');

    if (!accordion) return;

    const items = [...accordion.querySelectorAll('.faq_item')];

    const closeItem = (item) => {
        const answer = item.querySelector('.faq_answer');
        const button = item.querySelector('.faq_question');

        if (!answer || !button) return;

        item.classList.remove('is_open');
        button.setAttribute('aria-expanded', 'false');
        answer.style.maxHeight = null;
    };

    const openItem = (item) => {
        const answer = item.querySelector('.faq_answer');
        const button = item.querySelector('.faq_question');

        if (!answer || !button) return;

        item.classList.add('is_open');
        button.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = `${answer.scrollHeight}px`;
    };

    items.forEach((item) => {
        const button = item.querySelector('.faq_question');

        if (!button) return;

        if (item.classList.contains('is_open')) {
            openItem(item);
        }

        button.addEventListener('click', () => {
            const isOpen = item.classList.contains('is_open');

            items.forEach(closeItem);

            if (!isOpen) {
                openItem(item);
            }
        });
    });

    window.addEventListener('resize', () => {
        items.forEach((item) => {
            if (item.classList.contains('is_open')) {
                openItem(item);
            }
        });
    });
}

function initRevealAnimations() {
    const root = document.documentElement;
    root.classList.add('js-enabled');

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const revealSelectors = [
        /* manual markers for inner pages */
        '[data-reveal]',

        /* header */
        '.header > *',

        /* hero */
        '.hero_title h1',
        '.hero_title > p',
        '.hero_img_one',
        '.hero_img_two',
        '.hero_bottom_left',
        '.hero_bottom_right',

        /* advantages / first content section */
        '.adv_content > .adv_left',
        '.adv_content > .adv_right',
        '.adv_content .adv_left h2',
        '.adv_content .adv_left > p',
        '.adv_content .adv_right > p',
        '.adv_content .adv_right li',
        '.adv_content .adv_right > .p14',

        /* other sections */
        '.title_flex',
        '.choice_content .choice_card',
        '.types_of_ceilings h2',
        '.ceiling_type_card',
        '.which_choice h2',
        '.which_choice_subtitle',
        '.choice_item',
        '.price_factors',
        '.price_tariff_card',
        '.price_bottom > *',
        '.install_left',
        '.install_step',
        '.why_arvika_advantages',
        '.why_arvika_item',
        '.partners_left',
        '.partners_right',
        '.besides_left',
        '.besides_card',
        '.faq h2',
        '.faq_item',
        '.faq_cta',
        '.partners_logos',
        '.footer_top > *',
    ];

    const elements = [...new Set(
        revealSelectors.flatMap((selector) => [...document.querySelectorAll(selector)])
    )].filter((element) => {
        return !element.closest('.footer_bottom') && !element.classList.contains('reveal_item');
    });

    if (!elements.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
        elements.forEach((element) => element.classList.add('reveal_item', 'is_visible'));
        root.classList.add('reveal-ready');
        return;
    }

    elements.forEach((element) => {
        element.classList.add('reveal_item');
    });

    const setGroupDelays = (selector, step = 55, max = 260) => {
        [...document.querySelectorAll(selector)].forEach((element, index) => {
            if (!element.classList.contains('reveal_item')) return;
            element.style.setProperty('--reveal-delay', `${Math.min(index * step, max)}ms`);
        });
    };

    setGroupDelays('.header > *', 35, 140);
    setGroupDelays('.hero_title h1, .hero_title > p, .hero_img_one, .hero_img_two', 80, 320);
    setGroupDelays('.hero_bottom_left, .hero_bottom_right', 90, 180);
    setGroupDelays('.adv_content .adv_left h2, .adv_content .adv_left > p, .adv_content .adv_right > p, .adv_content .adv_right li, .adv_content .adv_right > .p14', 45, 260);

    root.classList.add('reveal-ready');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            entry.target.classList.add('is_visible');
            observer.unobserve(entry.target);
        });
    }, {
        threshold: 0.03,
        rootMargin: '0px 0px 90px 0px',
    });

    elements.forEach((element) => observer.observe(element));

    /* Принудительно запускаем элементы первого экрана и первого блока после первого paint,
       чтобы начальное состояние opacity/transform успело примениться. */
    requestAnimationFrame(() => {
        window.setTimeout(() => {
            elements.forEach((element) => {
                const rect = element.getBoundingClientRect();
                const isVisibleNow = rect.top < window.innerHeight * 1.08 && rect.bottom > 0;

                if (isVisibleNow) {
                    element.classList.add('is_visible');
                    observer.unobserve(element);
                }
            });
        }, 120);
    });
}

function initFileUploads() {
    var uploadControls = document.querySelectorAll('.designer_upload_control');

    uploadControls.forEach(function(control) {
        var input = control.querySelector('input[type="file"]');
        var uploadName = control.querySelector('[data-upload-name]');

        if (!input || !uploadName) return;

        input.addEventListener('change', function() {
            if (input.files && input.files.length > 0) {
                uploadName.textContent = input.files[0].name;
            } else {
                uploadName.textContent = '';
            }
        });
    });
}
