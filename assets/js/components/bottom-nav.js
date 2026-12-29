/**
 * Komponen Pintasan Halaman Bawah (Bottom Navigation Bar) lebar penuh seperti aplikasi mobile.
 */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    const path = window.location.pathname.toLowerCase();
    // Jangan tampilkan di halaman login atau modal catat transaksi
    if (path.indexOf('masuk.html') !== -1 || path.indexOf('tambah-transaksi.html') !== -1) {
      return;
    }
    if (document.getElementById('dh-bottom-nav')) return;

    const items = [
      { href: 'beranda.html', icon: 'home', label: 'Beranda' },
      { href: 'analitik.html', icon: 'bar_chart', label: 'Analitik' },
      { href: 'tambah-transaksi.html', icon: 'add_circle', label: 'Catat', primary: true },
      { href: 'riwayat.html', icon: 'receipt_long', label: 'Riwayat' },
      { href: 'anggaran-bulanan.html', icon: 'account_balance_wallet', label: 'Anggaran' },
    ];

    const nav = document.createElement('nav');
    nav.id = 'dh-bottom-nav';
    nav.className = 'dh-bottom-nav';
    nav.setAttribute('aria-label', 'Pintasan Halaman Mobile');

    nav.innerHTML = items
      .map(function (item) {
        const isActive =
          path.indexOf(item.href.toLowerCase()) !== -1 ||
          (item.href === 'beranda.html' && (path.endsWith('/') || path.endsWith('/index.html')));

        const cls = [
          'dh-bottom-nav__item',
          isActive ? 'is-active' : '',
          item.primary ? 'is-primary' : '',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          '<a href="' + item.href + '" class="' + cls + '">' +
            '<span class="material-symbols-outlined">' + item.icon + '</span>' +
            '<span>' + item.label + '</span>' +
          '</a>'
        );
      })
      .join('');

    document.body.classList.add('dh-has-bottom-nav');
    document.body.appendChild(nav);
  });
})();
