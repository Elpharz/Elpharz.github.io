/* Progressive enhancement only: share and copy buttons, and the enquiry-form offer preselect. Without JS the buttons stay hidden and the form works as before. */
(function () {
  'use strict';
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(new Error('copy failed')); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }
  function say(el, msg) {
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.textContent = ''; el.classList.remove('is-visible'); }, 2500);
  }
  var toast = document.querySelector('.toast');
  var canonical = document.querySelector('link[rel="canonical"]');
  var pageUrl = canonical ? canonical.href : location.href;

  document.querySelectorAll('.js-share').forEach(function (btn) {
    btn.hidden = false;
    btn.addEventListener('click', function () {
      if (navigator.share) {
        navigator.share({ title: document.title, url: pageUrl }).catch(function () {});
      } else {
        copyText(pageUrl).then(function () { say(toast, 'Link copied'); }, function () { say(toast, 'Copy failed. The link is ' + pageUrl); });
      }
    });
  });
  document.querySelectorAll('.js-copy').forEach(function (btn) {
    var status = btn.parentNode.querySelector('.copy-status');
    btn.hidden = false;
    btn.addEventListener('click', function () {
      copyText(btn.getAttribute('data-copy')).then(function () { say(status, 'Copied'); }, function () { say(status, 'Copy failed'); });
    });
  });

  /* Enquiry form: offer pages link to ./?enquiry=qa-sprint#contact or ./?enquiry=ai-eval-gate#contact.
     That pre-selects the Services option, adds a hidden "offer" field and names the offer in the email subject (FormSubmit _subject).
     Without JS the form posts as before with the subject "Portfolio enquiry". */
  var form = document.querySelector('form.enquiry');
  var role = form && form.querySelector('#f-role');
  var subject = form && form.querySelector('input[name="_subject"]');
  if (form && role && subject) {
    var SERVICES = 'Services enquiry (QA Sprint / AI Eval Gate)';
    var OFFERS = { 'qa-sprint': 'QA Sprint', 'ai-eval-gate': 'AI Eval Gate' };
    var baseSubject = subject.value;
    var offer = '';
    try { offer = OFFERS[new URLSearchParams(location.search).get('enquiry')] || ''; } catch (e) { offer = ''; }
    var offerField = null;
    if (offer) {
      offerField = document.createElement('input');
      offerField.type = 'hidden'; offerField.name = 'offer'; offerField.value = offer;
      form.appendChild(offerField);
      role.value = SERVICES;
    }
    var sync = function () {
      if (role.value === SERVICES) {
        subject.value = 'Services enquiry: ' + (offerField ? offer : 'QA Sprint / AI Eval Gate');
      } else {
        subject.value = baseSubject;
      }
      if (offerField) offerField.disabled = role.value !== SERVICES;
    };
    role.addEventListener('change', sync);
    sync();
  }
})();
