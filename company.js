// Renders the company block into #siteFooter and fills [data-company] spans.
(function () {
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function render() {
    const c = Object.assign({}, window.COMPANY || {}, window.COMPANY_OVERRIDE || {});
    document.querySelectorAll('[data-company]').forEach((el) => {
      el.textContent = c[el.getAttribute('data-company')] || '';
    });
    const host = document.getElementById('siteFooter');
    if (!host) return;
    const tel = String(c.phone || '').replace(/[^+\d]/g, '');
    // If the admin has set a Messenger link, it replaces the e-mail/phone line.
    // The admin ticks which company details are shown at the bottom of the page.
    const show = window.SITE_FOOTER_SHOW || { brand: true, legal_name: true, cvr: true, address: true, messenger: true, email: true, phone: true };
    const messenger = window.SITE_MESSENGER_URL && /^https:\/\//i.test(window.SITE_MESSENGER_URL) ? window.SITE_MESSENGER_URL : '';
    const items = [];
    if (show.messenger && messenger) items.push(`<a href="${esc(messenger)}" target="_blank" rel="noopener">${esc(t('footer_messenger_text'))}</a>`);
    if (show.email && c.email) items.push(`${t('footer_email')}: <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`);
    if (show.phone && c.phone) items.push(`${t('footer_phone')}: <a href="tel:${esc(tel)}">${esc(c.phone)}</a>`);
    const contactLine = items.length ? `<div>${items.join(' · ')}</div>` : '';
    const hide = { brand: !show.brand, legal_name: !show.legal_name, cvr: !show.cvr, address: !show.address };
    const nameParts = [];
    if (!hide.legal_name && c.legalName) nameParts.push(esc(c.legalName));
    if (!hide.cvr && c.cvr) nameParts.push(`${t('footer_cvr')} ${esc(c.cvr)}`);
    host.innerHTML = `
      <div class="footer-inner">
        ${!hide.brand && c.brand ? `<strong>${esc(c.brand)}</strong>` : ''}
        ${nameParts.length ? `<div>${nameParts.join(' · ')}</div>` : ''}
        ${!hide.address && c.address ? `<div>${esc(c.address)}</div>` : ''}
        ${contactLine}
        <div class="footer-links"><a href="/vilkaar.html">${t('footer_terms')}</a></div>
      </div>`;
  }
  window.renderSiteFooter = render; // called again when the admin's texts have loaded
  document.addEventListener('DOMContentLoaded', render);
  window.addEventListener('langchange', render);
})();
