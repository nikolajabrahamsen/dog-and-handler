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
    // The admin can choose which contact details to show (Messenger link, e-mail,
    // phone); only the filled-in ones are shown. If none are filled in, the
    // company's e-mail and phone from the company details are shown as before.
    const messenger = window.SITE_MESSENGER_URL && /^https:\/\//i.test(window.SITE_MESSENGER_URL) ? window.SITE_MESSENGER_URL : '';
    const adminMail = window.SITE_CONTACT_EMAIL || '';
    const adminPhone = window.SITE_CONTACT_PHONE || '';
    const items = [];
    if (messenger) items.push(`<a href="${esc(messenger)}" target="_blank" rel="noopener">${esc(t('footer_messenger_text'))}</a>`);
    if (adminMail) items.push(`${t('footer_email')}: <a href="mailto:${esc(adminMail)}">${esc(adminMail)}</a>`);
    if (adminPhone) items.push(`${t('footer_phone')}: <a href="tel:${esc(adminPhone.replace(/[^+\d]/g, ''))}">${esc(adminPhone)}</a>`);
    const contactLine = items.length
      ? `<div>${items.join(' · ')}</div>`
      : `<div>${t('footer_email')}: <a href="mailto:${esc(c.email)}">${esc(c.email)}</a> · ${t('footer_phone')}: <a href="tel:${esc(tel)}">${esc(c.phone)}</a></div>`;
    host.innerHTML = `
      <div class="footer-inner">
        <strong>${esc(c.brand)}</strong>
        <div>${esc(c.legalName)} · ${t('footer_cvr')} ${esc(c.cvr)}</div>
        <div>${esc(c.address)}</div>
        ${contactLine}
        <div class="footer-links"><a href="/vilkaar.html">${t('footer_terms')}</a></div>
      </div>`;
  }
  window.renderSiteFooter = render; // called again when the admin's texts have loaded
  document.addEventListener('DOMContentLoaded', render);
  window.addEventListener('langchange', render);
})();
