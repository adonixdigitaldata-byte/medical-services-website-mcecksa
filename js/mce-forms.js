/*! MCE Care Reusable Bilingual Forms & Booking Modal */
(function () {
  'use strict';

  var ENDPOINT = '/api/submit';
  var instanceCounter = 0;
  var activeModalTrigger = null;
  var modalBackdrop = null;
  var modalFormHandle = null;

  var LANG = (document.documentElement.getAttribute('lang') || '').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';

  var SERVICES = [
    { value: 'Home Nursing', en: 'Home Nursing', ar: 'التمريض المنزلي' },
    { value: 'Home Physiotherapy', en: 'Home Physiotherapy', ar: 'العلاج الطبيعي المنزلي' },
    { value: 'Home Laboratory Tests', en: 'Home Laboratory Tests', ar: 'التحاليل المخبرية المنزلية' },
    { value: 'Doctor Home Visit', en: 'Doctor Home Visit', ar: 'زيارة طبيب للمنزل' },
    { value: 'Elderly Care', en: 'Elderly Care', ar: 'رعاية كبار السن' },
    { value: 'Other Healthcare Services', en: 'Other Healthcare Services', ar: 'خدمات رعاية صحية أخرى' }
  ];

  var COPY = {
    en: {
      booking: {
        title: 'Book a Home Healthcare Visit',
        desc: 'Share your details and our team will contact you to arrange your home healthcare visit in Jeddah.',
        submit: 'Request a Home Visit',
        success: 'Thank you for your request. Our healthcare coordination team will contact you shortly.'
      },
      enquiry: {
        title: 'How Can We Help You?',
        desc: 'Have a question about our home healthcare services? Send us your enquiry and our team will get back to you.',
        submit: 'Submit Enquiry',
        success: 'Thank you for contacting MCE Care. Our team will get back to you shortly.'
      },
      labels: {
        name: 'Full Name',
        phone: 'Mobile Number',
        email: 'Email Address (Optional)',
        service: 'Required Service',
        district: 'District / Location in Jeddah',
        requirements: 'Additional Requirements (Optional)',
        message: 'Message'
      },
      placeholders: {
        name: 'Enter your full name',
        phone: '05X XXX XXXX',
        email: 'name@example.com',
        service: 'Select a service',
        district: 'e.g. Al Rawdah, Ash Sharafiyah, Al Hamra',
        requirements: 'Preferred time or brief coordination notes',
        message: 'How can our team help you?'
      },
      privacy: 'Please do not include confidential medical records, national ID numbers, or insurance documents.',
      sending: 'Sending...',
      closeModal: 'Close booking form',
      errors: {
        required: 'This field is required.',
        name: 'Please enter your full name.',
        phone: 'Please enter a valid Saudi mobile number (e.g. 05XXXXXXXX or +9665XXXXXXXX).',
        email: 'Please enter a valid email address.',
        service: 'Please select a healthcare service.',
        district: 'Please enter your district or location in Jeddah.',
        message: 'Please enter your message.',
        network: 'We could not send your request right now. Please try again or contact us on +966 50 022 9901.',
        rateLimit: 'Too many requests. Please wait a moment before trying again.',
        unavailable: 'Online form submission is temporarily unavailable. Please call or WhatsApp us on +966 50 022 9901.'
      }
    },
    ar: {
      booking: {
        title: 'احجز زيارة رعاية صحية منزلية',
        desc: 'شاركنا بياناتك وسيتواصل معك فريقنا لترتيب زيارة الرعاية الصحية المنزلية في جدة.',
        submit: 'طلب زيارة منزلية',
        success: 'شكراً لتقديم طلبك. سيتواصل معك فريق تنسيق الرعاية الصحية قريباً.'
      },
      enquiry: {
        title: 'كيف يمكننا مساعدتك؟',
        desc: 'هل لديك سؤال حول خدمات الرعاية الصحية المنزلية لدينا؟ أرسل استفسارك وسيتواصل معك فريقنا قريباً.',
        submit: 'إرسال الاستفسار',
        success: 'شكراً لتواصلك مع MCE Care. سيعاود فريقنا التواصل معك قريباً.'
      },
      labels: {
        name: 'الاسم الكامل',
        phone: 'رقم الجوال',
        email: 'البريد الإلكتروني (اختياري)',
        service: 'الخدمة المطلوبة',
        district: 'الحي / الموقع في جدة',
        requirements: 'متطلبات إضافية (اختياري)',
        message: 'الرسالة'
      },
      placeholders: {
        name: 'أدخل اسمك الكامل',
        phone: '05X XXX XXXX',
        email: 'name@example.com',
        service: 'اختر الخدمة المطلوبة',
        district: 'مثال: الروضة، الشرفية، الحمراء',
        requirements: 'الوقت المفضل أو ملاحظات مختصرة لتنسيق الزيارة',
        message: 'كيف يمكن لفريقنا مساعدتك؟'
      },
      privacy: 'يرجى عدم إرفاق تقارير طبية سرية أو رقم الهوية الوطنية أو مستندات التأمين.',
      sending: 'جارٍ الإرسال...',
      closeModal: 'إغلاق نموذج الحجز',
      errors: {
        required: 'هذا الحقل مطلوب.',
        name: 'يرجى إدخال الاسم الكامل.',
        phone: 'يرجى إدخال رقم جوال سعودي صحيح (مثل 05XXXXXXXX أو +9665XXXXXXXX).',
        email: 'يرجى إدخال بريد إلكتروني صحيح.',
        service: 'يرجى اختيار الخدمة المطلوبة.',
        district: 'يرجى إدخال الحي أو الموقع في جدة.',
        message: 'يرجى كتابة رسالتك.',
        network: 'تعذر إرسال طلبك حالياً. يرجى المحاولة مرة أخرى أو التواصل معنا عبر 9901 022 50 966+.',
        rateLimit: 'تم إرسال عدد كبير من الطلبات. يرجى الانتظار قليلاً والمحاولة مرة أخرى.',
        unavailable: 'خدمة إرسال النماذج غير متاحة مؤقتاً. يرجى الاتصال بنا أو التواصل عبر WhatsApp على 050 022 9901.'
      }
    }
  };

  var t = COPY[LANG];

  function getUtmParams() {
    var out = {};
    try {
      var params = new URLSearchParams(window.location.search);
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(function (key) {
        var val = params.get(key);
        if (val) out[key] = val.slice(0, 120);
      });
    } catch (e) {}
    return out;
  }

  function normalizeSaudiPhone(raw) {
    var digits = (raw || '').replace(/[\s\-().]/g, '');
    if (/^05\d{8}$/.test(digits)) return '+966' + digits.slice(1);
    if (/^5\d{8}$/.test(digits)) return '+966' + digits;
    if (/^\+9665\d{8}$/.test(digits)) return digits;
    if (/^9665\d{8}$/.test(digits)) return '+' + digits;
    if (/^009665\d{8}$/.test(digits)) return '+966' + digits.slice(5);
    return null;
  }

  function isValidEmail(raw) {
    if (!raw) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw);
  }

  function trackEvent(eventName, payload) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, payload);
      }
    } catch (e) {}
  }

  function inferServiceFromText(text) {
    var s = (text || '').toLowerCase();
    if (/nurs|تمريض|ممرض/.test(s)) return 'Home Nursing';
    if (/physio|rehab|علاج طبيعي|تأهيل/.test(s)) return 'Home Physiotherapy';
    if (/lab|blood|test|تحاليل|مختبر|سحب/.test(s)) return 'Home Laboratory Tests';
    if (/doctor|physician|طبيب|دكتور/.test(s)) return 'Doctor Home Visit';
    if (/elderly|senior|parent|كبار السن|مسن/.test(s)) return 'Elderly Care';
    return '';
  }

  function buildFormMarkup(type, uid, placement, opts) {
    var cfg = t[type];
    var isModal = placement === 'modal';
    var cardClass = isModal ? 'mcef-card mcef-card--modal' : 'mcef-card';
    var serviceOptions = '<option value="">' + t.placeholders.service + '</option>' +
      SERVICES.map(function (srv) {
        return '<option value="' + srv.value + '">' + srv[LANG] + '</option>';
      }).join('');

    var fieldsHtml = '';
    if (type === 'booking') {
      fieldsHtml =
        '<div class="mcef-field">' +
          '<label class="mcef-label" for="' + uid + '-name">' + t.labels.name + '<span class="mcef-req" aria-hidden="true">*</span></label>' +
          '<input class="mcef-input" type="text" id="' + uid + '-name" name="full_name" autocomplete="name" required maxlength="120" placeholder="' + t.placeholders.name + '">' +
          '<span class="mcef-field-error" id="' + uid + '-err-name" aria-live="polite"></span>' +
        '</div>' +
        '<div class="mcef-field">' +
          '<label class="mcef-label" for="' + uid + '-phone">' + t.labels.phone + '<span class="mcef-req" aria-hidden="true">*</span></label>' +
          '<input class="mcef-input mcef-input--ltr" type="tel" id="' + uid + '-phone" name="mobile" autocomplete="tel" inputmode="tel" required maxlength="20" placeholder="' + t.placeholders.phone + '">' +
          '<span class="mcef-field-error" id="' + uid + '-err-phone" aria-live="polite"></span>' +
        '</div>' +
        '<div class="mcef-field">' +
          '<label class="mcef-label" for="' + uid + '-service">' + t.labels.service + '<span class="mcef-req" aria-hidden="true">*</span></label>' +
          '<select class="mcef-select" id="' + uid + '-service" name="service" required>' + serviceOptions + '</select>' +
          '<span class="mcef-field-error" id="' + uid + '-err-service" aria-live="polite"></span>' +
        '</div>' +
        '<div class="mcef-field">' +
          '<label class="mcef-label" for="' + uid + '-district">' + t.labels.district + '<span class="mcef-req" aria-hidden="true">*</span></label>' +
          '<input class="mcef-input" type="text" id="' + uid + '-district" name="district" required maxlength="140" placeholder="' + t.placeholders.district + '">' +
          '<span class="mcef-field-error" id="' + uid + '-err-district" aria-live="polite"></span>' +
        '</div>' +
        '<div class="mcef-field mcef-field--full">' +
          '<label class="mcef-label" for="' + uid + '-requirements">' + t.labels.requirements + '</label>' +
          '<textarea class="mcef-textarea" id="' + uid + '-requirements" name="requirements" maxlength="1000" rows="3" placeholder="' + t.placeholders.requirements + '"></textarea>' +
          '<span class="mcef-field-error" id="' + uid + '-err-requirements" aria-live="polite"></span>' +
        '</div>';
    } else {
      fieldsHtml =
        '<div class="mcef-field">' +
          '<label class="mcef-label" for="' + uid + '-name">' + t.labels.name + '<span class="mcef-req" aria-hidden="true">*</span></label>' +
          '<input class="mcef-input" type="text" id="' + uid + '-name" name="full_name" autocomplete="name" required maxlength="120" placeholder="' + t.placeholders.name + '">' +
          '<span class="mcef-field-error" id="' + uid + '-err-name" aria-live="polite"></span>' +
        '</div>' +
        '<div class="mcef-field">' +
          '<label class="mcef-label" for="' + uid + '-phone">' + t.labels.phone + '<span class="mcef-req" aria-hidden="true">*</span></label>' +
          '<input class="mcef-input mcef-input--ltr" type="tel" id="' + uid + '-phone" name="mobile" autocomplete="tel" inputmode="tel" required maxlength="20" placeholder="' + t.placeholders.phone + '">' +
          '<span class="mcef-field-error" id="' + uid + '-err-phone" aria-live="polite"></span>' +
        '</div>' +
        '<div class="mcef-field mcef-field--full">' +
          '<label class="mcef-label" for="' + uid + '-email">' + t.labels.email + '</label>' +
          '<input class="mcef-input mcef-input--ltr" type="email" id="' + uid + '-email" name="email" autocomplete="email" maxlength="160" placeholder="' + t.placeholders.email + '">' +
          '<span class="mcef-field-error" id="' + uid + '-err-email" aria-live="polite"></span>' +
        '</div>' +
        '<div class="mcef-field mcef-field--full">' +
          '<label class="mcef-label" for="' + uid + '-message">' + t.labels.message + '<span class="mcef-req" aria-hidden="true">*</span></label>' +
          '<textarea class="mcef-textarea" id="' + uid + '-message" name="message" required maxlength="1500" rows="4" placeholder="' + t.placeholders.message + '"></textarea>' +
          '<span class="mcef-field-error" id="' + uid + '-err-message" aria-live="polite"></span>' +
        '</div>';
    }

    var headingTag = (opts && opts.headingTag) || 'h2';
    return (
      '<div class="' + cardClass + '">' +
        '<div class="mcef-header">' +
          '<' + headingTag + ' class="mcef-title" id="' + uid + '-title">' + cfg.title + '</' + headingTag + '>' +
          '<p class="mcef-desc">' + cfg.desc + '</p>' +
        '</div>' +
        '<form class="mcef-form" id="' + uid + '-form" novalidate data-mce-type="' + type + '" data-mce-placement="' + placement + '">' +
          '<div class="mcef-hp" aria-hidden="true">' +
            '<label for="' + uid + '-website">Website</label>' +
            '<input type="text" id="' + uid + '-website" name="website_url" tabindex="-1" autocomplete="off">' +
          '</div>' +
          '<div class="mcef-grid">' + fieldsHtml + '</div>' +
          '<div class="mcef-actions">' +
            '<button type="submit" class="mcef-submit" id="' + uid + '-submit">' +
              '<span class="mcef-spinner" aria-hidden="true"></span>' +
              '<span class="mcef-submit-label">' + cfg.submit + '</span>' +
            '</button>' +
          '</div>' +
          '<p class="mcef-privacy">' + t.privacy + '</p>' +
          '<div class="mcef-status" id="' + uid + '-status" role="status" aria-live="polite"></div>' +
        '</form>' +
      '</div>'
    );
  }

  function mountForm(container, type, placement, opts) {
    instanceCounter += 1;
    var uid = 'mcef-' + instanceCounter;
    var loadedAt = Date.now();
    var started = false;
    var submitting = false;

    container.innerHTML = buildFormMarkup(type, uid, placement, opts);

    var form = container.querySelector('form');
    var submitBtn = form.querySelector('.mcef-submit');
    var submitLabel = form.querySelector('.mcef-submit-label');
    var statusEl = form.querySelector('.mcef-status');
    var defaultLabel = t[type].submit;

    function setFieldError(fieldName, message) {
      var input = form.querySelector('[name="' + fieldName + '"]');
      var errEl = form.querySelector('#' + uid + '-err-' + (fieldName === 'full_name' ? 'name' : fieldName === 'mobile' ? 'phone' : fieldName));
      if (input) {
        if (message) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
      }
      if (errEl) errEl.textContent = message || '';
    }

    function clearErrors() {
      ['full_name', 'mobile', 'email', 'service', 'district', 'requirements', 'message'].forEach(function (n) {
        setFieldError(n, '');
      });
      statusEl.className = 'mcef-status';
      statusEl.textContent = '';
    }

    function showStatus(kind, text) {
      statusEl.className = 'mcef-status is-visible ' + (kind === 'success' ? 'is-success' : 'is-error');
      statusEl.textContent = text;
    }

    function setService(val) {
      var sel = form.querySelector('[name="service"]');
      if (!sel || !val) return;
      for (var i = 0; i < sel.options.length; i += 1) {
        if (sel.options[i].value === val) {
          sel.selectedIndex = i;
          setFieldError('service', '');
          break;
        }
      }
    }

    if (opts && opts.preselect) setService(opts.preselect);

    form.addEventListener('focusin', function () {
      if (started) return;
      started = true;
      var sel = form.querySelector('[name="service"]');
      trackEvent('form_start', {
        form_type: type,
        service: sel ? (sel.value || 'unspecified') : 'none',
        page_path: window.location.pathname,
        language: LANG,
        placement: placement
      });
    });

    form.addEventListener('input', function (e) {
      if (e.target && e.target.name) setFieldError(e.target.name, '');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (submitting) return;
      clearErrors();

      var fullName = (form.querySelector('[name="full_name"]').value || '').trim();
      var rawPhone = (form.querySelector('[name="mobile"]').value || '').trim();
      var normPhone = normalizeSaudiPhone(rawPhone);
      var hpVal = (form.querySelector('[name="website_url"]').value || '').trim();

      var emailEl = form.querySelector('[name="email"]');
      var serviceEl = form.querySelector('[name="service"]');
      var districtEl = form.querySelector('[name="district"]');
      var reqEl = form.querySelector('[name="requirements"]');
      var msgEl = form.querySelector('[name="message"]');

      var email = emailEl ? emailEl.value.trim() : '';
      var service = serviceEl ? serviceEl.value.trim() : '';
      var district = districtEl ? districtEl.value.trim() : '';
      var requirements = reqEl ? reqEl.value.trim() : '';
      var message = msgEl ? msgEl.value.trim() : '';

      var valid = true;
      var firstInvalid = null;

      function fail(field, errText) {
        setFieldError(field, errText);
        if (!firstInvalid) firstInvalid = form.querySelector('[name="' + field + '"]');
        valid = false;
      }

      if (fullName.length < 2) fail('full_name', t.errors.name);
      if (!normPhone) fail('mobile', t.errors.phone);

      if (type === 'booking') {
        if (!service) fail('service', t.errors.service);
        if (district.length < 2) fail('district', t.errors.district);
      } else {
        if (email && !isValidEmail(email)) fail('email', t.errors.email);
        if (message.length < 5) fail('message', t.errors.message);
      }

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var payload = {
        form_type: type,
        full_name: fullName,
        mobile: normPhone,
        email: email,
        service: service,
        district: district,
        requirements: requirements,
        message: message,
        language: LANG,
        placement: placement,
        source_url: window.location.href,
        page_path: window.location.pathname,
        website_url: hpVal,
        _ts: loadedAt,
        utm: getUtmParams()
      };

      submitting = true;
      submitBtn.disabled = true;
      submitBtn.classList.add('is-loading');
      submitLabel.textContent = t.sending;

      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            return { ok: res.ok, status: res.status, data: data };
          });
        })
        .then(function (result) {
          if (result.ok && result.data && result.data.ok) {
            showStatus('success', t[type].success);
            form.reset();
            loadedAt = Date.now();
            started = false;
            trackEvent('generate_lead', {
              form_type: type,
              service: service || 'none',
              page_path: window.location.pathname,
              language: LANG,
              placement: placement
            });
          } else {
            var msg = t.errors.network;
            if (result.status === 429) msg = t.errors.rateLimit;
            else if (result.status === 503) msg = t.errors.unavailable;
            else if (result.data && result.data.error) msg = result.data.error;
            showStatus('error', msg);
            trackEvent('form_error', {
              form_type: type,
              service: service || 'none',
              page_path: window.location.pathname,
              language: LANG,
              placement: placement
            });
          }
        })
        .catch(function () {
          showStatus('error', t.errors.network);
          trackEvent('form_error', {
            form_type: type,
            service: service || 'none',
            page_path: window.location.pathname,
            language: LANG,
            placement: placement
          });
        })
        .finally(function () {
          submitting = false;
          submitBtn.disabled = false;
          submitBtn.classList.remove('is-loading');
          submitLabel.textContent = defaultLabel;
        });
    });

    return {
      form: form,
      setService: setService,
      focusFirst: function () {
        var el = form.querySelector('[name="full_name"]');
        if (el) el.focus();
      }
    };
  }

  function ensureModal() {
    if (modalBackdrop) return;
    modalBackdrop = document.createElement('div');
    modalBackdrop.className = 'mcef-modal-backdrop';
    modalBackdrop.id = 'mce-booking-modal';
    modalBackdrop.setAttribute('role', 'dialog');
    modalBackdrop.setAttribute('aria-modal', 'true');
    modalBackdrop.setAttribute('aria-hidden', 'true');

    var dialog = document.createElement('div');
    dialog.className = 'mcef-modal-dialog';

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'mcef-modal-close';
    closeBtn.setAttribute('aria-label', t.closeModal);
    closeBtn.innerHTML = '&times;';

    var body = document.createElement('div');
    body.className = 'mcef-modal-body';

    dialog.appendChild(closeBtn);
    dialog.appendChild(body);
    modalBackdrop.appendChild(dialog);
    document.body.appendChild(modalBackdrop);

    modalFormHandle = mountForm(body, 'booking', 'modal', { headingTag: 'h2' });
    modalBackdrop.setAttribute('aria-labelledby', modalFormHandle.form.id.replace('-form', '-title'));

    closeBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', function (e) {
      if (e.target === modalBackdrop) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modalBackdrop.classList.contains('is-open')) closeModal();
    });
  }

  function openModal(service, trigger) {
    ensureModal();
    activeModalTrigger = trigger || null;
    if (service && modalFormHandle) modalFormHandle.setService(service);
    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('mcef-modal-open');
    setTimeout(function () {
      if (modalFormHandle) modalFormHandle.focusFirst();
    }, 50);
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('mcef-modal-open');
    if (activeModalTrigger && typeof activeModalTrigger.focus === 'function') {
      activeModalTrigger.focus();
    }
    activeModalTrigger = null;
  }

  function bindBookingTriggers() {
    document.addEventListener('click', function (e) {
      var target = e.target.closest('a, button');
      if (!target) return;
      if (target.closest('.mcef-card, .mcef-modal-dialog, .mobile-sticky-dock, header, footer, nav')) return;
      if (target.type === 'submit') return;

      var href = (target.getAttribute('href') || '').trim();
      if (/^(tel:|mailto:|https?:\/\/wa\.me|https?:\/\/api\.whatsapp)/i.test(href)) return;

      var isExplicit = target.hasAttribute('data-mce-book');
      var txt = (target.textContent || '').replace(/\s+/g, ' ').trim();
      var isBookHref = href === '#booking' || href === '#book';
      var isBookText = /\b(book a home|book a service|book your home|book an in-home|book nursing|book physiotherapy|book home blood|book doctor|request a callback|request a home clinical|book now)\b/i.test(txt) ||
                       /(احجز زيارة منزلية|احجز الآن|اطلب زيارة منزلية|احجز موعد)/.test(txt);

      if (!isExplicit && !isBookHref && !isBookText) return;

      e.preventDefault();
      var srv = target.getAttribute('data-mce-service') || inferServiceFromText(txt + ' ' + (target.getAttribute('aria-label') || ''));
      openModal(srv, target);
    });
  }

  function init() {
    var nodes = document.querySelectorAll('[data-mce-form]');
    nodes.forEach(function (el) {
      var type = el.getAttribute('data-mce-form') === 'enquiry' ? 'enquiry' : 'booking';
      var preselect = el.getAttribute('data-mce-service') || '';
      var headingTag = el.getAttribute('data-mce-heading') || 'h2';
      mountForm(el, type, 'inline', { preselect: preselect, headingTag: headingTag });
    });
    bindBookingTriggers();
  }

  window.MCEForms = {
    openBookingModal: openModal,
    closeBookingModal: closeModal
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
