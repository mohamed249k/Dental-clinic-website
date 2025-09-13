// app.js
(() => {
  document.body.classList.remove('no-js');

  // ===== Utilities =====
  const $ = (sel, ctx=document) => ctx.querySelector(sel);
  const $$ = (sel, ctx=document) => [...ctx.querySelectorAll(sel)];
  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));

  // ===== Navigation Toggle =====
  const navToggle = $('#navToggle');
  const siteNav = $('#siteNav');
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const open = siteNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    // Close on link click (mobile)
    siteNav.addEventListener('click', e => {
      if (e.target.matches('a') && siteNav.classList.contains('open')) {
        siteNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ===== Hero Reveal =====
  const hero = $('#home');
  const heroReveal = () => hero && hero.classList.add('revealed');
  if (hero) requestAnimationFrame(heroReveal);

  // ===== Countdown (Offer ends date) =====
  const countdownEl = $('#countdown');
  const deadline = new Date('2025-09-30T21:00:00+02:00'); // adjust as needed
  function updateCountdown(){
    const now = new Date();
    let diff = Math.max(0, deadline - now);
    const d = Math.floor(diff / (1000*60*60*24)); diff -= d*86400000;
    const h = Math.floor(diff / (1000*60*60)); diff -= h*3600000;
    const m = Math.floor(diff / (1000*60)); diff -= m*60000;
    const s = Math.floor(diff / 1000);
    countdownEl.innerHTML = [
      ['Days', d], ['Hrs', h], ['Min', m], ['Sec', s]
    ].map(([label,val]) => `<div class="pill"><div><strong>${String(val).padStart(2,'0')}</strong></div><small>${label}</small></div>`).join('');
  }
  if (countdownEl) { updateCountdown(); setInterval(updateCountdown, 1000); }

  // ===== Animated Counters =====
  const counters = $$('.counter');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        const el = entry.target;
        const target = +el.dataset.count;
        let start = 0;
        const step = () => {
          start += Math.max(1, Math.ceil(target/60));
          el.textContent = start >= target ? target : start;
          if (start < target) requestAnimationFrame(step);
        };
        step();
        io.unobserve(el);
      }
    });
  }, {threshold:.4});
  counters.forEach(c => io.observe(c));

  // ===== Cost Calculator =====
  const prices = {
    fillings: 'EGP 600 – 1,200',
    braces: 'EGP 18,000 – 35,000',
    whitening: 'EGP 1,200 – 3,500',
    implants: 'EGP 12,000 – 25,000'
  };
  const calcService = $('#calcService');
  const calcPrice = $('#calcPrice');
  if (calcService) {
    const updatePrice = () => calcPrice.textContent = prices[calcService.value] || '—';
    calcService.addEventListener('change', updatePrice);
    updatePrice();
  }

  // ===== Booking Form Validation =====
  const form = $('#bookingForm');
  if (form){
    // min date = today
    const dateInput = $('#date');
    if (dateInput){
      const today = new Date(); today.setHours(0,0,0,0);
      dateInput.min = today.toISOString().slice(0,10);
    }
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      let valid = true;
      const name = $('#name');
      const phone = $('#phone');
      const service = $('#service');
      const date = $('#date');
      const setErr = (el,msg)=>{ el.nextElementSibling.textContent = msg; valid=false; }
      $$('.error', form).forEach(e=>e.textContent='');

      if (!name.value.trim()) setErr(name,'Required');
      if (!/^\+?\d[\d\s-]{6,}$/.test(phone.value.trim())) setErr(phone,'Invalid phone');
      if (!service.value) setErr(service,'Choose a service');
      if (!date.value) setErr(date,'Choose a date');

      if (valid){
        alert('Thank you! We will contact you to confirm your appointment.');
        form.reset();
      }
    });
  }

  // ===== Before/After Slider =====
  const slider = $('#baSlider');
  const afterImg = $('.ba-img.after');
  const handle = $('.ba-handle');
  if (slider && afterImg && handle){
    const sync = () => {
      const v = clamp(+slider.value,0,100);
      afterImg.style.clipPath = `inset(0 0 0 ${v}%)`;
      handle.style.left = `${v}%`;
    };
    slider.addEventListener('input', sync); sync();
  }

  // ===== Testimonials Slider =====
  const sliderEl = $('#testimonials .slider');
  if (sliderEl){
    const slides = $$('.slide', sliderEl);
    const dots = $('.dots', sliderEl);
    let idx = 0;
    const go = (i) => {
      idx = (i+slides.length)%slides.length;
      $('.slides', sliderEl).style.transform = `translateX(-${idx*100}%)`;
      dots.querySelectorAll('button').forEach((b,n)=>b.classList.toggle('active', n===idx));
    };
    slides.forEach((_,i)=>{
      const b = document.createElement('button');
      b.setAttribute('role','tab');
      b.addEventListener('click',()=>go(i));
      dots.appendChild(b);
    });
    go(0);
    $('.prev', sliderEl).addEventListener('click', ()=>go(idx-1));
    $('.next', sliderEl).addEventListener('click', ()=>go(idx+1));
    setInterval(()=>go(idx+1), 5000);
  }

  // ===== Chatbot Placeholder =====
  const chatBtn = $('#consultBtn');
  const chatModal = $('#chatModal');
  const chatLog = $('#chatLog');
  const chatForm = $('#chatForm');
  const chatInput = $('#chatInput');
  const openModal = m => { m.hidden = false; setTimeout(()=>m.querySelector('[data-close]').focus(), 10); }
  const closeModal = m => m.hidden = true;
  if (chatBtn) chatBtn.addEventListener('click', ()=>openModal(chatModal));
  $$('.modal [data-close]').forEach(btn=>btn.addEventListener('click', e=> closeModal(btn.closest('.modal'))));
  document.addEventListener('keydown', e=>{
    if (e.key==='Escape') $$('.modal').forEach(m=>!m.hidden && closeModal(m));
  });
  if (chatForm){
    chatForm.addEventListener('submit', e=>{
      e.preventDefault();
      const msg = chatInput.value.trim(); if (!msg) return;
      const u = document.createElement('div'); u.className='user'; u.textContent=msg; chatLog.appendChild(u);
      chatInput.value='';
      const reply = (t)=>{ const b=document.createElement('div'); b.className='bot'; b.textContent=t; chatLog.appendChild(b); chatLog.scrollTop = chatLog.scrollHeight; };
      setTimeout(()=>{
        const lower = msg.toLowerCase();
        if (lower.includes('price')||lower.includes('cost')) reply('For an estimate, use the Cost Calculator in Services. Final price after examination.');
        else if (lower.includes('whitening')) reply('Whitening promo is 30% off this month. You can book in the Appointments section.');
        else if (lower.includes('braces')) reply('We offer metal, ceramic, and clear aligners. Consultation helps choose the best option.');
        else reply('Thanks! A coordinator will contact you soon. You can also call 0111 7774313.');
      }, 400);
    });
  }

  // ===== Video Modal (YouTube embed) =====
  const videoBtn = $('#openVideo');
  const videoModal = $('#videoModal');
  const videoFrame = $('#videoFrame');
  if (videoBtn){
    videoBtn.addEventListener('click', ()=>{
      openModal(videoModal);
      videoFrame.innerHTML = `<iframe title="Clinic Tour" src="https://www.youtube.com/embed/UZi7pQzQ-9o?rel=0&autoplay=1" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    });
    $('[data-close]', videoModal).addEventListener('click', ()=> videoFrame.innerHTML='');
  }

  // ===== Theme (Dark Mode) =====
  const themeToggle = $('#themeToggle');
  const applyTheme = (mode) => {
    document.documentElement.classList.toggle('dark', mode==='dark');
    themeToggle.setAttribute('aria-pressed', String(mode==='dark'));
  };
  const savedTheme = localStorage.getItem('theme');
  applyTheme(savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeToggle.addEventListener('click', ()=>{
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    localStorage.setItem('theme', next); applyTheme(next);
  });

  // ===== Language (EN / AR) =====
  const langToggle = $('#langToggle');
  const i18n = {
    en: {
      tagline: "We provide you with a healthy, beautiful smile using the latest technologies.",
      "nav.home":"Home","nav.about":"About","nav.services":"Services","nav.doctors":"Doctors","nav.appointments":"Appointments","nav.testimonials":"Testimonials","nav.blog":"Blog","nav.contact":"Contact",
      "cta.book":"Book Appointment","cta.consult":"Consult Now",
      "stats.patients":"+1000 happy patients","stats.years":"+10 years experience","stats.specialists":"+15 specialists",
      "offer.title":"Special Offer","offer.desc":"30% off Teeth Whitening","offer.book":"Book now",
      "about.title":"About Us","about.text1":"At Ora Dental Clinic, we specialize in Periodontics (gum health), Endodontics (root canals), and Orthodontics (braces & teeth straightening).",
      "about.text2":"Our modern equipment and compassionate team ensure your comfort and the best outcomes.",
      "about.point1":"Digital X-ray & 3D imaging","about.point2":"Pain-managed treatments","about.point3":"Sterilization & safety first","about.caption":"A skilled, friendly team ready to help.",
      "services.title":"Our Services","services.fillings":"Fillings","services.fillings.desc":"Restore decayed teeth with durable, natural-looking materials.",
      "services.braces":"Braces","services.braces.desc":"Fixed & clear aligners to straighten your smile.",
      "services.whitening":"Whitening","services.whitening.desc":"In-clinic and take-home whitening solutions.",
      "services.implants":"Dental Implants","services.implants.desc":"Implant-supported crowns for long-term function.",
      "calc.title":"Cost Calculator","calc.choose":"Choose a service","calc.estimate":"Estimated price:","calc.note":"* Final cost after examination.",
      "spec.ortho":"Orthodontics","spec.perio":"Periodontics & Implants","spec.fillings":"Fillings","spec.general":"Dentist",
      "appt.title":"Book an Appointment","form.name":"Full Name","form.phone":"Phone","form.service":"Service","form.date":"Preferred Date","form.choose":"Choose...","form.submit":"Submit",
      "ba.title":"Before & After",
      "testimonials.title":"What Our Patients Say",
      "video.title":"Clinic Tour","video.desc":"Take a quick look at our comfortable and modern clinic.","video.play":"Play Video","video.note":"Video opens in a modal.",
      "faq.title":"FAQ","faq.q1":"Do braces hurt?","faq.a1":"You may feel mild pressure for a few days; it improves quickly.",
      "faq.q2":"Are root canals painful?","faq.a2":"With modern anesthesia, most patients feel comfortable during treatment.",
      "faq.q3":"How long does whitening last?","faq.a3":"12–24 months depending on diet and care.",
      "certs.title":"Certifications & Awards",
      "blog.title":"Dental Care Tips","blog.art1.title":"How to Brush Effectively","blog.art1.desc":"Use gentle circular motions for two minutes, twice a day.",
      "blog.art2.title":"Flossing 101","blog.art2.desc":"Floss daily to prevent gum disease and cavities between teeth.",
      "blog.art3.title":"When to See a Dentist","blog.art3.desc":"Visit every 6 months or if you notice pain, bleeding gums, or sensitivity.",
      "contact.title":"Contact Us",
      "contact.addr.title":"Address:","contact.addr.text":"برج (د) عمارات بانوراما سموحه، بجوار نادي النصر اخر كوبري ١٥ مايو خلف هاني ميكس وبنك كريدت اجريكول، فوق شركة مزايا للسياحة – العيادة الدور الأول اخر الطرقه يسار.",
      "hours.title":"Working hours:",
      "chat.title":"Online Consultation","chat.note":"This is a demo assistant — no medical advice."
    },
    ar: {
      tagline:"نمنحك ابتسامة صحية وجميلة باستخدام أحدث التقنيات.",
      "nav.home":"الرئيسية","nav.about":"من نحن","nav.services":"الخدمات","nav.doctors":"الأطباء","nav.appointments":"الحجز","nav.testimonials":"آراء المرضى","nav.blog":"المدونة","nav.contact":"تواصل معنا",
      "cta.book":"احجز الآن","cta.consult":"استشارة فورية",
      "stats.patients":"+1000 مريض سعيد","stats.years":"+10 سنوات خبرة","stats.specialists":"+15 متخصصًا",
      "offer.title":"عرض خاص","offer.desc":"خصم 30% على تبييض الأسنان","offer.book":"احجز الآن",
      "about.title":"من نحن","about.text1":"نحن في عيادة أورا لطب الأسنان متخصصون في علاج اللثة، علاج الجذور، والتقويم.",
      "about.text2":"نجهز أحدث الأجهزة الطبية مع فريق رحيم يضمن راحتك وأفضل النتائج.",
      "about.point1":"أشعة رقمية وتصوير ثلاثي الأبعاد","about.point2":"علاجات بإدارة دقيقة للألم","about.point3":"تعقيم وسلامة أولًا","about.caption":"فريق محترف وودود لخدمتك.",
      "services.title":"خدماتنا","services.fillings":"حشوات","services.fillings.desc":"استعادة الأسنان المتسوسة بمواد متينة وبمظهر طبيعي.",
      "services.braces":"تقويم","services.braces.desc":"تقويم ثابت وشفاف لابتسامة مستقيمة.",
      "services.whitening":"تبييض","services.whitening.desc":"تبييض داخل العيادة ومجموعات منزلية.",
      "services.implants":"زراعة الأسنان","services.implants.desc":"تركيبات مدعومة بالزرعات لوظيفة طويلة الأمد.",
      "calc.title":"حاسبة التكلفة","calc.choose":"اختر الخدمة","calc.estimate":"السعر التقريبي:","calc.note":"* السعر النهائي بعد الكشف.",
      "spec.ortho":"تقويم الأسنان","spec.perio":"علاج اللثة وزراعة الأسنان","spec.fillings":"حشوات","spec.general":"طبيب أسنان",
      "appt.title":"حجز موعد","form.name":"الاسم الكامل","form.phone":"الهاتف","form.service":"الخدمة","form.date":"التاريخ المفضل","form.choose":"اختر...","form.submit":"إرسال",
      "ba.title":"قبل وبعد",
      "testimonials.title":"ماذا يقول مرضانا",
      "video.title":"جولة في العيادة","video.desc":"تعرف سريعًا على عيادتنا الحديثة والمريحة.","video.play":"تشغيل الفيديو","video.note":"سيتم فتح الفيديو في نافذة.",
      "faq.title":"الأسئلة الشائعة","faq.q1":"هل يسبب التقويم ألمًا؟","faq.a1":"قد تشعر بضغط خفيف لبضعة أيام ثم يزول.",
      "faq.q2":"هل علاج الجذور مؤلم؟","faq.a2":"مع التخدير الحديث يشعر معظم المرضى بالراحة أثناء العلاج.",
      "faq.q3":"كم يدوم التبييض؟","faq.a3":"من 12 إلى 24 شهرًا حسب العادات والعناية.",
      "certs.title":"الشهادات والجوائز",
      "blog.title":"نصائح العناية بالأسنان","blog.art1.title":"طريقة تنظيف فعّالة","blog.art1.desc":"حركات دائرية لطيفة لدقيقتين مرتين يوميًا.",
      "blog.art2.title":"أساسيات استخدام الخيط","blog.art2.desc":"استخدم الخيط يوميًا لمنع أمراض اللثة وتسوس ما بين الأسنان.",
      "blog.art3.title":"متى أزور طبيب الأسنان؟","blog.art3.desc":"كل 6 أشهر أو عند وجود ألم أو نزيف لثة أو حساسية.",
      "contact.title":"تواصل معنا",
      "contact.addr.title":"العنوان:","contact.addr.text":"برج (د) عمارات بانوراما سموحه، بجوار نادي النصر اخر كوبري ١٥ مايو خلف هاني ميكس وبنك كريدت اجريكول، فوق شركة مزايا للسياحة – العيادة الدور الأول اخر الطرقه يسار.",
      "hours.title":"مواعيد العمل:",
      "chat.title":"الاستشارة الإلكترونية","chat.note":"مساعد توضيحي — ليس نصيحة طبية."
    }
  };
  const updateI18n = (lang) => {
    $$('[data-i18n]').forEach(el=>{
      const key = el.dataset.i18n;
      const value = i18n[lang][key];
      if (value) el.textContent = value;
    });
  };
  let lang = localStorage.getItem('lang') || 'en';
  updateI18n(lang);
  document.documentElement.dir = (lang==='ar' ? 'rtl' : 'ltr');
  document.documentElement.lang = lang;
  langToggle.textContent = (lang==='ar' ? 'EN' : 'AR');
  langToggle.addEventListener('click', ()=>{
    lang = (lang==='en') ? 'ar' : 'en';
    localStorage.setItem('lang', lang);
    updateI18n(lang);
    document.documentElement.dir = (lang==='ar' ? 'rtl' : 'ltr');
    document.documentElement.lang = lang;
    langToggle.textContent = (lang==='ar' ? 'EN' : 'AR');
  });

  // ===== Footer Year =====
  $('#year').textContent = new Date().getFullYear();

  // ===== PWA Ready (Manifest + SW via Blob) =====
  try{
    const manifest = {
      name: "Ora Dental Clinic",
      short_name: "Ora Dental",
      start_url: ".",
      display: "standalone",
      background_color: "#0ea5e9",
      theme_color: "#0ea5e9",
      icons: [{
        src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Cpath fill='%23fff' d='M64 12c22 0 40 15 40 36 0 20-14 30-22 53-2 6-5 10-10 10-7 0-9-9-12-18-3 9-5 18-12 18-5 0-8-4-10-10-8-23-22-33-22-53 0-21 18-36 40-36z'/%3E%3Ccircle cx='83' cy='34' r='6' fill='%230ea5e9'/%3E%3C/svg%3E",
        sizes: "128x128",
        type: "image/svg+xml",
        purpose: "any"
      }]
    };
    const blob = new Blob([JSON.stringify(manifest)], {type:'application/manifest+json'});
    const url = URL.createObjectURL(blob);
    const link = document.getElementById('manifest-dynamic');
    link.href = url;

    if ('serviceWorker' in navigator) {
      const swCode = `
        self.addEventListener('install', e => {
          e.waitUntil(caches.open('ora-v1').then(c=>c.addAll(['./','./index.html','./styles.css','./app.js'])));
          self.skipWaiting();
        });
        self.addEventListener('activate', e => self.clients.claim());
        self.addEventListener('fetch', e => {
          e.respondWith(caches.match(e.request).then(r=> r || fetch(e.request)));
        });
      `;
      const swBlob = new Blob([swCode], {type:'text/javascript'});
      const swUrl = URL.createObjectURL(swBlob);
      navigator.serviceWorker.register(swUrl).catch(()=>{});
    }
  }catch(e){ /* silent */ }

})();
