// Admin card "Tekster": edit the Danish and English texts of the site.
// Runs after admin.js and reuses its login (accessToken / authHeaders()).
(function () {
  const L = (da, en) => ({ da, en });
  const UI = {
    heading: L('Tekster', 'Texts'),
    intro: L('Ret teksterne på hjemmesiden – både dansk og engelsk. Ændringer vises med det samme efter du har trykket Gem. Tryk "Gendan standard" for at gå tilbage til den oprindelige tekst.', 'Edit the texts on the website, in Danish and English. Changes show up straight after you press Save. Press "Restore default" to go back to the original text.'),
    save: L('Gem tekster', 'Save texts'),
    saving: L('Gemmer…', 'Saving…'),
    saved: L('Gemt. Teksterne er opdateret på hjemmesiden.', 'Saved. The texts are updated on the website.'),
    nothing: L('Ingen ændringer at gemme.', 'No changes to save.'),
    failed: L('Det lykkedes ikke at gemme', 'Could not save'),
    restore: L('Gendan standard', 'Restore default'),
    da: L('Dansk', 'Danish'),
    en: L('Engelsk', 'English'),
    loading: L('Indlæser tekster…', 'Loading texts…'),
    loadFailed: L('Kunne ikke indlæse teksterne.', 'Could not load the texts.'),
    termsWarn: L('Handelsbetingelserne er juridiske. Når du gemmer en ændring her, opdateres datoen "Sidst opdateret" på siden automatisk. Skriv et tomt felt for at gendanne standardteksten. Tomme linjer laver nyt afsnit.', 'The terms are legal text. When you save a change here, the "Last updated" date on the page is updated automatically. Clear a field to restore the default text. Blank lines make a new paragraph.'),
    emailNote: L('Mailene sendes kun på dansk. Teksten sættes ind nederst i bekræftelsesmailen, lige over kvitteringsoplysningerne. Svar-adressen gælder alle mails fra siden; står den tom, bruges den faste adresse.', 'Emails are only sent in Danish. The text is placed at the bottom of the confirmation email, just above the receipt details. The reply address applies to all emails from the site; if empty, the fixed address is used.'),
    contactNote: L('Sæt flueben ved de firmaoplysninger fra "Firmaoplysninger", der skal stå nederst på siden. Oplysningerne rettes kun ét sted, og mails og vilkår bruger dem uanset flueben.', 'Tick the company details from "Company details" that should appear at the bottom of the page. Details are edited in one place only, and emails and terms use them whatever is ticked.'),
    clear: L('Ryd feltet', 'Clear field'),
    invalid_cvr: L('CVR-nummer skal være 8 cifre.', 'The CVR number must be 8 digits.'),
    invalid_text: L('Feltet indeholder ugyldige tegn eller er for langt.', 'The field contains invalid characters or is too long.'),
    companyNote: L('Bruges i handelsbetingelserne og på kvitteringer og bekræftelsesmails, og felterne kan ikke stå tomme. Hvad der vises nederst på siden, vælges under "Vis nederst på siden". Ret kun, hvis oplysningerne ændrer sig.', 'Used in the terms and on receipts and confirmation emails; these fields cannot be left empty. What is shown at the bottom of the page is chosen under "Shown at the bottom of the page". Only change these if the details change.'),
    showHeading: L('Vis i bunden af siden', 'Show at the bottom of the page'),
    invalid_link: L('Linket skal starte med https://', 'The link must start with https://'),
    invalid_email: L('E-mailadressen ser ikke rigtig ud.', 'The email address does not look right.'),
    invalid_phone: L('Telefonnummeret må kun indeholde tal, mellemrum og +.', 'The phone number may only contain digits, spaces and +.'),
    sellerNote: L('Punkt 1 (Sælger) kan ikke rettes her, fordi det kommer fra firmaoplysningerne.', 'Section 1 (Seller) cannot be edited here because it comes from the company details.'),
  };
  const lang = () => (typeof getLang === 'function' && getLang() === 'en') ? 'en' : 'da';
  const u = (k) => UI[k][lang()];

  const GROUPS = [
    { id: 'front', title: L('Forside', 'Front page'), fields: [
      { key: 'tagline', label: L('Lille overskrift over teksten', 'Small heading above the text') },
      { key: 'hero_intro', label: L('Tekst øverst på forsiden', 'Intro text at the top'), multi: true },
      { key: 'classes_heading', label: L('Overskrift over holdene', 'Heading above the classes') },
    ] },
    { id: 'newsletter', title: L('Nyhedsbrevsboksen på forsiden', 'Newsletter box on the front page'), fields: [
      { key: 'nl_signup_heading', label: L('Overskrift', 'Heading') },
      { key: 'nl_signup_text', label: L('Tekst', 'Text'), multi: true },
      { key: 'nl_signup_note', label: L('Lille tekst under knappen', 'Small text under the button') },
    ] },
    { id: 'facebook', title: L('Besked til Facebook-brugere', 'Notice for Facebook visitors'), fields: [
      { key: 'inapp_title', label: L('Overskrift', 'Heading') },
      { key: 'inapp_text', label: L('Forklaring', 'Explanation'), multi: true },
      { key: 'inapp_ios', label: L('Vejledning til iPhone', 'Instructions for iPhone'), multi: true },
      { key: 'inapp_android', label: L('Vejledning til Android', 'Instructions for Android'), multi: true },
    ] },
    { id: 'company', title: L('Firmaoplysninger', 'Company details'), note: 'companyNote', daOnly: true, fields: [
      { key: 'company_brand', label: L('Navn på hundeskolen', 'Brand name'), langs: ['da'], plain: true, companyProp: 'brand' },
      { key: 'company_legal_name', label: L('Firmanavn', 'Company name'), langs: ['da'], plain: true, companyProp: 'legalName' },
      { key: 'company_cvr', label: L('CVR-nummer', 'CVR number'), langs: ['da'], plain: true, companyProp: 'cvr' },
      { key: 'company_address', label: L('Adresse', 'Address'), langs: ['da'], plain: true, companyProp: 'address' },
      { key: 'company_email', label: L('E-mail (vilkår og kvitteringer)', 'Email (terms and receipts)'), langs: ['da'], plain: true, companyProp: 'email' },
      { key: 'company_phone', label: L('Telefon (vilkår og kvitteringer)', 'Phone (terms and receipts)'), langs: ['da'], plain: true, companyProp: 'phone' },
      { key: 'messenger_url', label: L('Link til jeres Messenger, fx https://m.me/jeressidenavn (valgfrit)', 'Link to your Messenger, e.g. https://m.me/yourpagename (optional)'), langs: ['da'], plain: true, def: { da: '' } },
      { key: 'footer_messenger_text', label: L('Teksten på Messenger-linket', 'Text of the Messenger link'), langs: ['da', 'en'] },
    ] },
    { id: 'contact', title: L('Vis nederst på siden', 'Shown at the bottom of the page'), note: 'contactNote', daOnly: true, fields: [
      { key: 'footer_show_brand', label: L('Navn på hundeskolen', 'Brand name'), check: true, on: true },
      { key: 'footer_show_legal_name', label: L('Firmanavn', 'Company name'), check: true, on: true },
      { key: 'footer_show_cvr', label: L('CVR-nummer', 'CVR number'), check: true, on: true },
      { key: 'footer_show_address', label: L('Adresse', 'Address'), check: true, on: true },
      { key: 'footer_show_messenger', label: L('Messenger-link', 'Messenger link'), check: true, on: true },
      { key: 'footer_show_email', label: L('E-mail', 'Email'), check: true, on: 'noMessenger' },
      { key: 'footer_show_phone', label: L('Telefon', 'Phone'), check: true, on: 'noMessenger' },
    ] },
    { id: 'terms', title: L('Handelsbetingelser', 'Terms and conditions'), warn: 'termsWarn', note: 'sellerNote', fields: [] },
    { id: 'email', title: L('Bekræftelsesmail', 'Confirmation email'), note: 'emailNote', daOnly: true, fields: [
      { key: 'email_reply_to', label: L('Svar-adresse: hvor kundens svar på mails lander (kvitteringer og nyhedsbreve)', 'Reply address: where customers\' replies go (receipts and newsletters)'), langs: ['da'], plain: true, def: { da: '' } },
      { key: 'email_extra', label: L('Ekstra besked (valgfri), fx "Husk godbidder og drikkevand"', 'Extra message (optional), e.g. "Remember treats and water"'), multi: true, def: { da: '' } },
      { key: 'email_closing', label: L('Afslutning', 'Closing line'), multi: true, def: { da: 'Vi glæder os til at se jer!' } },
    ] },
  ];

  let overrides = { da: {}, en: {} };
  let defaults = { da: {}, en: {} };   // key -> default text
  let initial = { da: {}, en: {} };    // key -> text shown when loaded (effective)
  let termsTitles = { da: {}, en: {} };

  function loadScript(src) {
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = resolve;
      document.head.appendChild(s);
    });
  }

  // The default terms text is read from the terms page itself, so it never gets out of step.
  async function loadTermsDefaults() {
    if (!window.COMPANY) await loadScript('/company-config.js');
    const html = await (await fetch('/vilkaar.html', { cache: 'no-store' })).text();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const c = window.COMPANY || {};
    doc.querySelectorAll('[data-company]').forEach((el) => { el.textContent = c[el.getAttribute('data-company')] || ''; });
    ['da', 'en'].forEach((lg) => {
      const block = doc.querySelector(`.terms-lang[data-lang="${lg}"]`);
      if (!block) return;
      block.querySelectorAll('h2').forEach((h2) => {
        const n = parseInt(h2.textContent, 10);
        if (!(n >= 2 && n <= 9)) return;
        const paras = [];
        let el = h2.nextElementSibling;
        while (el && el.tagName !== 'H2') { if (el.tagName === 'P') paras.push(el.textContent.replace(/\s+/g, ' ').trim()); el = el.nextElementSibling; }
        defaults[lg]['terms_' + n] = paras.join('\n\n');
        termsTitles[lg][n] = h2.textContent.trim();
      });
    });
  }

  function loadUiDefaults() {
    GROUPS.forEach((g) => g.fields.forEach((f) => {
      ['da', 'en'].forEach((lg) => {
        if (f.companyProp) { defaults[lg][f.key] = lg === 'da' ? ((window.COMPANY || {})[f.companyProp] || '') : ''; return; }
        if (f.def) { defaults[lg][f.key] = f.def[lg] || ''; return; }
        const base = (typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS[lg]) ? TRANSLATIONS[lg][f.key] : '';
        defaults[lg][f.key] = base || '';
      });
    }));
  }

  function termsFields() {
    const out = [];
    for (let n = 2; n <= 9; n++) {
      out.push({ key: 'terms_' + n, multi: true, tall: true, label: { da: (termsTitles.da[n] || n + '.'), en: (termsTitles.en[n] || n + '.') } });
    }
    return out;
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])); }
  const effective = (lg, key) => (overrides[lg][key] != null && overrides[lg][key].trim() ? overrides[lg][key] : (defaults[lg][key] || ''));

  // Default of a footer tick box: e-mail and phone are off when a Messenger link is saved.
  function checkDefault(f) { return f.on === 'noMessenger' ? !(overrides.da.messenger_url || '').trim() : true; }
  function checkedState(f) {
    const t = typed0['da|' + f.key];
    if (t != null) return t === '1';
    const o = (overrides.da[f.key] || '').trim();
    return o === '1' ? true : o === '0' ? false : checkDefault(f);
  }
  let typed0 = {};

  function render() {
    const host = document.getElementById('textsBody');
    if (!host) return;
    const open = new Set([...host.querySelectorAll('details[open]')].map((d) => d.dataset.group));
    document.getElementById('textsHeading').textContent = u('heading');
    document.getElementById('textsIntro').textContent = u('intro');
    const saveBtn = document.getElementById('textsSaveBtn');
    if (saveBtn && !saveBtn.disabled) saveBtn.textContent = u('save');
    // keep what the user typed if we re-render (language switch)
    const typed = {};
    host.querySelectorAll('textarea[data-key]').forEach((ta) => { typed[ta.dataset.lang + '|' + ta.dataset.key] = ta.value; });
    host.querySelectorAll('input[type=checkbox][data-key]').forEach((cb) => { typed['da|' + cb.dataset.key] = cb.checked ? '1' : '0'; });
    typed0 = typed;

    host.innerHTML = GROUPS.map((g) => {
      const fields = g.id === 'terms' ? termsFields() : g.fields;
      const groupLangs = g.daOnly ? ['da'] : ['da', 'en'];
      return `<details class="txt-group" data-group="${g.id}"${open.has(g.id) ? ' open' : ''}>
        <summary>${esc(g.title[lang()])}</summary>
        ${g.warn ? `<p class="txt-warn">${esc(u(g.warn))}</p>` : ''}
        ${g.note ? `<p class="txt-note">${esc(u(g.note))}</p>` : ''}
        ${fields.map((f) => `
          <div class="txt-field">
            ${f.check ? `<label class="txt-check" style="display:flex;align-items:center;gap:12px;margin:0;padding:8px 0;cursor:pointer;font-size:15px;color:var(--bone)"><input type="checkbox" style="width:20px;height:20px;flex:none;margin:0;padding:0;accent-color:var(--brass-bright)" data-key="${f.key}" data-lang="da"${checkedState(f) ? ' checked' : ''}> ${esc(f.label[lang()])}</label>` : `
            <div class="txt-label">${esc(f.label[lang()])}</div>
            <div class="txt-cols${(f.langs || groupLangs).length === 1 ? ' one' : ''}">
              ${(f.langs || groupLangs).map((lg) => {
                const id = typed[lg + '|' + f.key];
                const val = id != null ? id : effective(lg, f.key);
                const rows = f.tall ? Math.min(14, Math.max(4, Math.ceil(val.length / 55) + 1)) : (f.multi ? 3 : 1);
                return `<div class="txt-col">
                  ${f.plain ? '' : `<label class="txt-lang">${esc(UI[lg][lang()])}</label>`}
                  <textarea data-key="${f.key}" data-lang="${lg}" rows="${rows}" autocomplete="off" spellcheck="false" data-lpignore="true">${esc(val)}</textarea>
                  <button type="button" class="txt-restore" data-key="${f.key}" data-lang="${lg}">${esc(f.plain && !f.companyProp ? u('clear') : u('restore'))}</button>
                </div>`;
              }).join('')}
            </div>`}
          </div>`).join('')}
      </details>`;
    }).join('');

    host.querySelectorAll('.txt-restore').forEach((b) => b.addEventListener('click', () => {
      const ta = host.querySelector(`textarea[data-key="${b.dataset.key}"][data-lang="${b.dataset.lang}"]`);
      ta.value = defaults[b.dataset.lang][b.dataset.key] || '';
    }));
  }

  function snapshotInitial() {
    initial = { da: {}, en: {} };
    document.querySelectorAll('#textsBody textarea[data-key]').forEach((ta) => { initial[ta.dataset.lang][ta.dataset.key] = ta.value; });
    document.querySelectorAll('#textsBody input[type=checkbox][data-key]').forEach((cb) => { initial.da[cb.dataset.key] = cb.checked ? '1' : '0'; });
  }

  async function waitForLogin() {
    for (let i = 0; i < 100; i++) { if (typeof accessToken !== 'undefined' && accessToken) return true; await new Promise((r) => setTimeout(r, 100)); }
    return false;
  }

  async function loadOverrides() {
    const res = await fetch('/api/texts', { headers: authHeaders(), cache: 'no-store' });
    if (!res.ok) throw new Error('load failed');
    const data = await res.json();
    overrides = { da: data.texts.da || {}, en: data.texts.en || {} };
  }

  async function save() {
    const msg = document.getElementById('textsMsg');
    const btn = document.getElementById('textsSaveBtn');
    const items = [];
    document.querySelectorAll('#textsBody textarea[data-key]').forEach((ta) => {
      const lg = ta.dataset.lang, key = ta.dataset.key, val = ta.value;
      if (val === initial[lg][key]) return; // unchanged
      const isDefault = val.trim() === '' || val.trim() === (defaults[lg][key] || '').trim();
      items.push({ key, lang: lg, value: isDefault ? '' : val });
    });
    document.querySelectorAll('#textsBody input[type=checkbox][data-key]').forEach((cb) => {
      const val = cb.checked ? '1' : '0';
      if (val === initial.da[cb.dataset.key]) return;
      const f = GROUPS.flatMap((g) => g.fields).find((x) => x.key === cb.dataset.key);
      items.push({ key: cb.dataset.key, lang: 'da', value: cb.checked === checkDefault(f) ? '' : (cb.checked ? '1' : '0') });
    });
    if (!items.length) { msg.textContent = u('nothing'); msg.hidden = false; return; }
    btn.disabled = true; btn.textContent = u('saving'); msg.hidden = true;
    try {
      const res = await fetch('/api/texts', { method: 'PUT', headers: authHeaders(), body: JSON.stringify({ items }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { const err = new Error(data.error || res.status); err.code = data.code; throw err; }
      await loadOverrides();
      render();
      snapshotInitial();
      msg.textContent = u('saved');
    } catch (e) {
      msg.textContent = UI[e.code] ? u(e.code) : `${u('failed')}: ${e.message}`;
    }
    msg.hidden = false;
    btn.disabled = false; btn.textContent = u('save');
  }

  async function init() {
    const host = document.getElementById('textsBody');
    if (!host) return;
    host.textContent = u('loading');
    try {
      if (!(await waitForLogin())) return;
      if (!window.COMPANY) await loadScript('/company-config.js');
      loadUiDefaults();
      await Promise.all([loadTermsDefaults(), loadOverrides()]);
      render();
      snapshotInitial();
    } catch (e) {
      console.error(e);
      host.textContent = u('loadFailed');
      return;
    }
    document.getElementById('textsSaveBtn').addEventListener('click', save);
    window.addEventListener('langchange', () => { render(); /* typed values are kept */ });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
