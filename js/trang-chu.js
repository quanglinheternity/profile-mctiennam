(function () {
    'use strict';

    var giam = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var chuot = matchMedia('(hover: hover) and (pointer: fine)').matches;
    var kep = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

    // Đèn follow: chùm sáng vàng chạy theo chuột, tự về lại MC khi chuột rời đi
    var hero = document.querySelector('.hero');
    if (hero && chuot && !giam) {
        var goc = function () { return [hero.clientWidth * .68, hero.clientHeight * .4]; };
        var dich = goc(), vt = [hero.clientWidth * .3, hero.clientHeight * .2], raf = 0;
        var ve = function () {
            vt[0] += (dich[0] - vt[0]) * .08;
            vt[1] += (dich[1] - vt[1]) * .08;
            hero.style.setProperty('--x', vt[0].toFixed(1) + 'px');
            hero.style.setProperty('--y', vt[1].toFixed(1) + 'px');
            var con = Math.abs(dich[0] - vt[0]) + Math.abs(dich[1] - vt[1]) > .5;
            raf = con ? requestAnimationFrame(ve) : 0;
        };
        var chay = function () { if (!raf) { raf = requestAnimationFrame(ve); } };
        hero.addEventListener('pointermove', function (e) {
            var r = hero.getBoundingClientRect();
            dich = [e.clientX - r.left, e.clientY - r.top];
            chay();
        }, { passive: true });
        hero.addEventListener('pointerleave', function () { dich = goc(); chay(); });
        addEventListener('resize', function () { dich = goc(); chay(); });
        chay();
    }

    if (giam) { return; }

    // Kim tuyến đỏ rơi nhẹ ở đầu trang, tự nghỉ khi cuộn qua
    var kt = document.querySelector('.hero-kim-tuyen'), but = kt && kt.getContext('2d');
    if (but && 'IntersectionObserver' in window) {
        var rongKt, caoKt, hat = [], khung = 0, truoc = 0;
        var mau = ['#FFC4B8', '#E5322D', '#FF8A7A'];
        var doKt = function () {
            var tl = Math.min(devicePixelRatio || 1, 2);
            rongKt = hero.clientWidth; caoKt = hero.clientHeight;
            kt.width = rongKt * tl; kt.height = caoKt * tl;
            but.setTransform(tl, 0, 0, tl, 0, 0);
            var n = rongKt < 768 ? 26 : 54;
            hat = Array.from({ length: n }, function (_, i) {
                return { x: Math.random() * rongKt, y: Math.random() * caoKt, c: 1.5 + Math.random() * 3, v: 14 + Math.random() * 26, g: Math.random() * 6.3, q: 1 + Math.random() * 2.5, m: mau[i % 3] };
            });
        };
        var veKt = function (t) {
            var dt = Math.min((t - truoc) / 1000, .05); truoc = t;
            but.clearRect(0, 0, rongKt, caoKt);
            hat.forEach(function (h) {
                h.y += h.v * dt; h.g += h.q * dt; h.x += Math.sin(h.g) * 10 * dt;
                if (h.y > caoKt + 6) { h.y = -6; h.x = Math.random() * rongKt; }
                var lat = Math.cos(h.g * 1.7);
                but.globalAlpha = .2 + .65 * Math.abs(lat);
                but.fillStyle = h.m;
                but.save(); but.translate(h.x, h.y); but.rotate(h.g);
                but.fillRect(-h.c / 2, -h.c * lat / 2, h.c, h.c * lat);
                but.restore();
            });
            khung = requestAnimationFrame(veKt);
        };
        doKt();
        addEventListener('resize', function () { if (hero.clientWidth !== rongKt) { doKt(); } });
        new IntersectionObserver(function (d) {
            cancelAnimationFrame(khung);
            if (d[d.length - 1].isIntersecting) { truoc = performance.now(); khung = requestAnimationFrame(veKt); }
        }).observe(hero);
    }

    // Hiện dần khi cuộn tới. Nội dung vẫn hiện sẵn nếu trình duyệt không hỗ trợ
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (ds) {
            ds.forEach(function (d) {
                if (!d.isIntersecting) { return; }
                io.unobserve(d.target);
                if (d.target.dataset.dem) { dem(d.target); } else { d.target.classList.remove('cho-hien'); }
            });
        }, { threshold: .2 });
        document.querySelectorAll('.hien').forEach(function (el) { el.classList.add('cho-hien'); io.observe(el); });
        document.querySelectorAll('[data-dem]').forEach(function (el) { io.observe(el); });
    }

    function dem(el) {
        var n = +el.dataset.dem, t0 = performance.now();
        (function buoc(t) {
            var p = kep((t - t0) / 1400, 0, 1);
            el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3)));
            if (p < 1) { requestAnimationFrame(buoc); }
        })(t0);
    }

    // Tuyên ngôn: từng từ sáng lên theo nhịp cuộn
    var tn = document.querySelector('.tuyen-ngon'), tu = [];
    if (tn) {
        (function tach(nut) {
            Array.from(nut.childNodes).forEach(function (n) {
                if (n.nodeType === 1) { return tach(n); }
                var f = document.createDocumentFragment();
                n.textContent.split(/(\s+)/).forEach(function (m) {
                    if (!m.trim()) { return f.append(m); }
                    var s = document.createElement('span');
                    s.textContent = m;
                    tu.push(s);
                    f.append(s);
                });
                n.replaceWith(f);
            });
        })(tn);
    }

    var the = Array.from(document.querySelectorAll('.the-dv'));
    var tv = document.querySelector('.thu-vien'), dai = document.querySelector('.thu-vien-dai'), quang = 0;
    var rong = matchMedia('(min-width: 992px) and (min-height: 600px)');

    function doLai() {
        var ghim = rong.matches && chuot;
        tv.classList.toggle('ghim', ghim);
        dai.style.transform = '';
        quang = ghim ? Math.max(0, dai.scrollWidth - document.documentElement.clientWidth) : 0;
        tv.style.height = ghim ? innerHeight + quang + 'px' : '';
        capNhat();
    }

    var cho = false;
    function capNhat() {
        cho = false;
        var vh = innerHeight;
        if (tn) {
            var r = tn.getBoundingClientRect(), p = kep((.85 * vh - r.top) / (.45 * vh + r.height), 0, 1), N = tu.length;
            tu.forEach(function (s, i) { s.style.opacity = (.18 + .82 * kep((p * 1.1 - i / N) / .1, 0, 1)).toFixed(2); });
        }
        the.forEach(function (el, i) {
            var sau = the[i + 1];
            if (!sau) { return; }
            var a = sau.getBoundingClientRect().top, h = el.offsetHeight;
            var t = kep(1 - (a - 92) / h, 0, 1);
            el.style.transform = 'scale(' + (1 - .05 * t).toFixed(4) + ')';
        });
        if (quang) {
            dai.style.transform = 'translate3d(' + -kep(-tv.getBoundingClientRect().top, 0, quang) + 'px,0,0)';
        }
    }

    if (tv) {
        // Dùng phím Tab: cuộn trang tới đúng ảnh đang chọn
        dai.addEventListener('focusin', function (e) {
            var a = e.target.closest('.su-kien');
            if (!quang || !a || !a.matches(':focus-visible')) { return; }
            tv.querySelector('.thu-vien-ray').scrollLeft = 0;
            scrollTo(0, tv.offsetTop + kep(a.offsetLeft - innerWidth / 3, 0, quang));
        });
        addEventListener('scroll', function () { if (!cho) { cho = true; requestAnimationFrame(capNhat); } }, { passive: true });
        addEventListener('resize', doLai);
        addEventListener('load', doLai);
        doLai();
    }
})();

// Đối tác nói gì: hai nút trước / sau, và tự chuyển sau mỗi 6 giây.
// Tạm dừng khi rê chuột, khi đang dùng bàn phím, hoặc khi phần này không ở trên màn hình.
(function ($) {
    var khung = document.querySelector('.cam-nhan-luoi');
    if (!khung) return;
    var bang = $(khung).find('.testimonial-carousel'), hen, re = false, thay = false;
    function henLai() {
        clearTimeout(hen);
        hen = setTimeout(function () {
            if (thay && !re && !document.hidden && !khung.querySelector(':focus-visible')) bang.trigger('next.owl.carousel');
            henLai();
        }, 6000);
    }
    $(khung).find('.loi-nut button').on('click', function () { bang.trigger(this.dataset.huong + '.owl.carousel'); });
    khung.addEventListener('click', henLai);
    khung.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') re = true; });
    khung.addEventListener('pointerleave', function () { re = false; henLai(); });
    new IntersectionObserver(function (x) { thay = x[0].isIntersecting; henLai(); }, { threshold: .3 }).observe(khung);
})(jQuery);
