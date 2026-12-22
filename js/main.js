(function ($) {
    "use strict";

    // Người dùng bật "giảm chuyển động" trên máy
    var giamChuyenDong = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Spinner
    var spinner = function () {
        setTimeout(function () {
            if ($('#spinner').length > 0) {
                $('#spinner').removeClass('show');
            }
        }, 1);
    };
    spinner();
    
    
    // Initiate the wowjs
    if (!giamChuyenDong) {
        new WOW().init();
    }


    // Sticky Navbar
    $(window).scroll(function () {
        if ($(this).scrollTop() > 0) {
            $('.navbar').addClass('position-fixed bg-dark shadow-sm');
        } else {
            $('.navbar').removeClass('position-fixed bg-dark shadow-sm');
        }
    });
    
    
    // Back to top button
    $(window).scroll(function () {
        if ($(this).scrollTop() > 300) {
            $('.back-to-top').fadeIn('slow');
        } else {
            $('.back-to-top').fadeOut('slow');
        }
    });
    $('.back-to-top').click(function () {
        $('html, body').animate({scrollTop: 0}, 1500, 'easeInOutExpo');
        return false;
    });


    // Testimonials carousel
    $('.testimonial-carousel').owlCarousel({
        autoplay: !giamChuyenDong,
        smartSpeed: 1000,
        loop: true,
        nav: false,
        dots: true,
        items: 1,
        dotsData: true,
    });


    // Dải logo đối tác: nhân đôi nhóm logo để chạy nối liền
    var daiLogo = $('.dai-doi-tac');
    if (daiLogo.length && !giamChuyenDong) {
        daiLogo.find('.dai-doi-tac-nhom').clone().attr('aria-hidden', 'true')
            .appendTo(daiLogo.find('.dai-doi-tac-khung')).find('img').attr('alt', '');
        daiLogo.addClass('dang-chay');
    }


    // Trình chiếu đầu trang không tự chạy khi giảm chuyển động
    var hero = document.getElementById('header-carousel');
    if (hero && giamChuyenDong) {
        hero.removeAttribute('data-bs-ride');
    }


    // Nút dừng / chạy tiếp
    $('.nut-dung').click(function () {
        var laHero = $(this).data('dung') === 'hero';
        var dung = $(this).attr('aria-pressed') !== 'true';
        $(this).attr('aria-pressed', String(dung))
            .find('i').toggleClass('bi-pause-fill', !dung).toggleClass('bi-play-fill', dung);
        if (laHero) {
            var carousel = bootstrap.Carousel.getInstance(hero) || new bootstrap.Carousel(hero);
            carousel[dung ? 'pause' : 'cycle']();
            $(hero).toggleClass('tam-dung', dung);
        } else {
            daiLogo.toggleClass('tam-dung', dung);
        }
    });


    // "Gửi Yêu Cầu": web tĩnh không tự gửi được, nên mở hộp liên hệ
    // kèm nút soạn sẵn email có thông tin khách vừa nhập
    var oLienHe = $('.js-gui-yeu-cau').siblings('input');
    function moHopLienHe() {
        var lienHe = $.trim(oLienHe.val());
        var hop = $('#bookingModal');
        hop.find('.js-gui-email').remove();
        if (lienHe) {
            var email = hop.find('a[href^="mailto:"]').first().attr('href').split('?')[0];
            var noiDung = 'Chào MC Tiến Nam,\n\nTôi muốn được tư vấn về MC cho sự kiện.\nLiên hệ của tôi: ' + lienHe;
            $('<div class="js-gui-email mb-4">')
                .append($('<p class="mb-2">').text('Yêu cầu chưa được gửi. Bấm nút dưới để gửi qua email với liên hệ: ' + lienHe))
                .append($('<a class="btn btn-primary">').text('Gửi Qua Email')
                    .attr('href', email + '?subject=' + encodeURIComponent('Đặt lịch MC') + '&body=' + encodeURIComponent(noiDung)))
                .prependTo(hop.find('.modal-body'));
        }
        (bootstrap.Modal.getInstance(hop[0]) || new bootstrap.Modal(hop[0])).show();
    }
    $('.js-gui-yeu-cau').click(moHopLienHe);
    oLienHe.keydown(function (e) {
        if (e.key === 'Enter') {
            moHopLienHe();
        }
    });

})(jQuery);

