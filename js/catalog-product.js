
initCatalogProductPage();

function initCatalogProductPage() {
    initProductGallery();
    initViewedProductsSlider();
}

function initProductGallery() {
    if (typeof Swiper === 'undefined') return;

    var thumbs = document.querySelector('[data-product-gallery-thumbs]');
    var main = document.querySelector('[data-product-gallery-main]');

    if (!thumbs || !main) return;

    var thumbsSwiper = new Swiper(thumbs, {
        direction: 'vertical',
        slidesPerView: 5,
        spaceBetween: 20,
        watchSlidesProgress: true,
        breakpoints: {
            0: {
                slidesPerView: 3,
                spaceBetween: 20,
            },
            769: {
                slidesPerView: 5,
                spaceBetween: 20,
            },
        },
    });

    new Swiper(main, {
        slidesPerView: 1,
        spaceBetween: 0,
        speed: 520,
        watchOverflow: true,
        thumbs: {
            swiper: thumbsSwiper,
        },
    });

    if (typeof GLightbox !== 'undefined') {
        GLightbox({
            selector: '.product_lightbox',
            touchNavigation: true,
            loop: true,
            closeButton: true,
        });
    }
}

function initViewedProductsSlider() {
    if (typeof Swiper === 'undefined') return;

    var slider = document.querySelector('[data-viewed-products]');
    if (!slider) return;

    new Swiper(slider, {
        slidesPerView: 2,
        spaceBetween: 20,
        speed: 520,
        watchOverflow: true,
        navigation: {
            prevEl: '.viewed_slider_prev',
            nextEl: '.viewed_slider_next',
        },
        breakpoints: {
            0: {
                slidesPerView: 2,
                spaceBetween: 20,
            },
            769: {
                slidesPerView: 3,
                spaceBetween: 20,
            },
            1201: {
                slidesPerView: 4,
                spaceBetween: 20,
            },
        },
    });
}
