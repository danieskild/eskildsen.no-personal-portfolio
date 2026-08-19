// ========= INTERNATIONALIZATION (i18n) =========
const translations = {
  no: {
    // Nav
    "nav.about": "Om meg",
    "nav.experience": "Erfaring",
    "nav.skills": "Ferdigheter",
    "nav.education": "Utdanning",
    "nav.home": "Hjem",
    "nav.booking": "Book tid",
    "nav.contact": "Kontakt",

    // Theme toggle
    "theme.toggle.dark": "Bytt til lys modus",
    "theme.toggle.light": "Bytt til mørkt modus",

    // Hero
    "hero.badge": "MSc Informasjonsteknologi & Økonomi",
    "hero.subtitle": "Student ved UiB. Åpen for utfordringer. Basert i Bergen.",
    "hero.cta": "Book tid",
    "hero.scroll": "Scroll",

    // Marquee
    "marquee.fotball": "Fotball",
    "marquee.kretsdommer": "Kretsdommer",
    "marquee.forsvaret": "Forsvaret",
    "marquee.matematikk": "Matematikk",

    // About
    "about.label": "Om meg",
    "about.title": "Student, leder, problemløser",
    "about.description": "Ambisiøs student med bena godt plantet på jorden.",
    "about.p1": "Jeg er en <strong><span id='age-display'>21</span> år gammel</strong> student ved Universitetet i Bergen, der jeg studerer <strong>Informasjonsteknologi og Økonomi (ITØK)</strong>. Med bakgrunn fra Forsvaret og erfaring som fotballdommer, privatveileder i matematikk, og bakerimedarbeider — trives jeg best når dagene er fulle.",
    "about.p2": "Når jeg ikke er på forelesning eller trener, finner du meg som <strong>kretsdommer</strong> på fotballbaner rundt Bergen, eller involvert i <strong>Enigma</strong> — ITØK-linjeforeningen. Engasjert, sosial, og alltid klar for nye utfordringer.",
    "about.stat1.label": "År gammel",
    "about.stat2.label": "ITØK @ UiB",
    "about.stat3.label": "Forsvaret fullført",
    "about.stat4.label": "Kretsdommer",

    // Experience
    "exp.label": "Erfaring",
    "exp.title": "Variert arbeidserfaring",
    "exp.description": "Fra militæret til fotballbanen, fra bakeriet til mattetimer.",

    "exp.1.date": "Mars 2025 — nå",
    "exp.1.title": "Kretsdommer",
    "exp.1.org": "NFF Hordaland",
    "exp.1.desc": "Dømmer ungdoms- og lokalkamper i Bergen og omegn. Ansvar for regeloverholdelse, konflikthåndtering og rask beslutningstaking under press.",
    "exp.1.tag1": "Fotball",
    "exp.1.tag2": "NFF",
    "exp.1.tag3": "Lederskap",

    "exp.2.date": "2024",
    "exp.2.title": "Førstegangstjeneste",
    "exp.2.org": "Forsvaret",
    "exp.2.desc": "Fullført militærtjeneste med våpensertifisering og flåtevedlikehold. Utviklet disiplin, teamarbeid, og evne til å fungere under krevende forhold.",
    "exp.2.tag1": "Militært",
    "exp.2.tag2": "Disiplin",
    "exp.2.tag3": "Teamarbeid",

    "exp.3.date": "Juni 2022 — nå",
    "exp.3.title": "Bakerimedarbeider",
    "exp.3.org": "Baker Brun Vestkanten",
    "exp.3.desc": "Jobber med kundeservice, salg og daglig drift i et av Bergens mest kjente bakerier, og har erfaring med effektivitet, nøyaktighet og kundebehandling i høyt tempo.",
    "exp.3.tag1": "Kundeservice",
    "exp.3.tag2": "Salg",
    "exp.3.tag3": "Bergen",

    "exp.4.date": "September 2023 — nå",
    "exp.4.title": "Privatlærer i Matematikk",
    "exp.4.org": "Selvstendig",
    "exp.4.desc": "Gir privatundervisning i matematikk for elever i ungdomsskole og videregående. Spesialisert i videregående matte.",
    "exp.4.tag1": "Matematikk",
    "exp.4.tag2": "Undervisning",
    "exp.4.tag3": "Videregående",

    "exp.5.date": "Mars 2026 — nå",
    "exp.5.title": "Fanzone-ansvarlig",
    "exp.5.org": "Sportsklubben Brann",
    "exp.5.desc": "Organiserer stemning og aktiviteter for supportere på Brann Stadion kampdager. Bidrar til å skape en engasjerende og inkluderende matchday-opplevelse.",
    "exp.5.tag1": "SK Brann",
    "exp.5.tag2": "Events",
    "exp.5.tag3": "Supporter",

    // Skills
    "skills.label": "Ferdigheter",
    "skills.title": "Teknisk & personlig",
    "skills.description": "Fra Python-programmering til kommunikasjon på fotballbanen.",

    "skills.1.title": "Programmering",
    "skills.1.p1": "Python",
    "skills.1.p2": "Algoritmer",
    "skills.1.p3": "Dataanalyse",
    "skills.1.p4": "Git",
    "skills.1.p5": "HTML/CSS",
    "skills.1.p6": "SQL",

    "skills.2.title": "Akademisk",
    "skills.2.p1": "Kalkulus",
    "skills.2.p2": "Diskret matematikk",
    "skills.2.p3": "Sannsynlighet",
    "skills.2.p4": "Makroøkonomi",
    "skills.2.p5": "Statistikk",
    "skills.2.p6": "Økonomi",

    "skills.3.title": "IT & Sikkerhet",
    "skills.3.p1": "Nettverkssikkerhet",
    "skills.3.p2": "Datastrukturer",
    "skills.3.p3": "VPN",
    "skills.3.p4": "Cloud (GDrive, OneDrive)",
    "skills.3.p5": "macOS/iOS",

    "skills.4.title": "Fotball & Sport",
    "skills.4.p1": "Kretsdommer NFF",
    "skills.4.p2": "Regelkunnskap",
    "skills.4.p3": "Konflikthåndtering",
    "skills.4.p4": "Løping",
    "skills.4.p5": "Styrketrening",

    "skills.5.title": "Personlig",
    "skills.5.p1": "Kommunikasjon",
    "skills.5.p2": "Samarbeid",
    "skills.5.p3": "Problemløsning",
    "skills.5.p4": "Tidsstyring",
    "skills.5.p5": "Lederskap",

    "skills.6.title": "Språk",
    "skills.6.p1": "Norsk (morsmål)",
    "skills.6.p2": "Engelsk (flytende)",
    "skills.6.p3": "Tysk (grunnleggende)",

    // Education
    "edu.label": "Utdanning",
    "edu.title": "Akademisk reise",
    "edu.date": "2025 — 2030",
    "edu.degree": "MSc Informasjonsteknologi og Økonomi",
    "edu.school": "Universitetet i Bergen (UiB)",
    "edu.detail1": "Bergen",
    "edu.detail2": "5 år integrert",
    "edu.detail3": "Enigma linjeforening",
    "edu.courses.title": "Nøkkelfag",
    "edu.course1": "Makroøkonomi",
    "edu.course2": "Datastrukturer",
    "edu.course3": "Diskret Matematikk",
    "edu.course4": "Sannsynlighetsregning",
    "edu.course5": "Nettverkssikkerhet",
    "edu.course6": "Pengepolitikk",
    "edu.course7": "Realvalutakurser",
    "edu.video.title": "Om ITØK-studiet ved UiB",
    "edu.cta": "Les mer om ITØK",

    // Projects
    "nav.travel": "Prosjekter",
    "projects.label": "Prosjekter",
    "projects.title": "Hva jeg bygger",
    "projects.description": "Prosjekter jeg jobber med — fra webutvikling til dataanalyse.",
    "projects.soon.title": "Kommer snart",
    "projects.soon.sub": "Coming soon",
    "projects.1.title": "Prosjekt 1",
    "projects.1.sub": "Python · Algoritmer",
    "projects.2.title": "Prosjekt 2",
    "projects.2.sub": "Web · HTML/CSS",
    "projects.3.title": "Prosjekt 3",
    "projects.3.sub": "Dataanalyse · SQL",

    // Booking
    "booking.label": "Book tid",
    "booking.title": "La oss møtes",
    "booking.description": "Velg en tid som passer deg direkte i kalenderen min.",

    // Academic interests
    "acad.label": "Akademiske interesser",
    "acad.title": "Faglig nysgjerrighet",
    "acad.description": "Temaer jeg fordyper meg i — fra pengepolitikk til algoritmeoptimering.",
    "acad.1.type": "Makroøkonomi",
    "acad.1.title": "Pengepolitikk og rentedynamikk",
    "acad.1.meta": "Norges Bank, inflasjonsstyring, Taylor-regelen",
    "acad.2.type": "Markedsanalyse",
    "acad.2.title": "Arbitrasje og markedsanalyse",
    "acad.2.meta": "Verdipapiranalyse, aksjemarkeder, porteføljeoptimering",
    "acad.3.type": "Informatikk",
    "acad.3.title": "Algoritmer og datastrukturer",
    "acad.3.meta": "Python-optimering, kompleksitetsanalyse, grafalgoritmer",
    "acad.4.type": "Matematikk",
    "acad.4.title": "Sannsynlighetsregning og statistikk",
    "acad.4.meta": "Bayesiansk inferens, stokastiske prosesser, hypotesetesting",

    // GitHub
    "github.title": "GitHub",
    "github.desc": "Sjekk ut prosjektene mine — fra Python-algoritmer til nettverkseksperimenter.",
    "github.cta": "Gå til GitHub",

    // Contact
    "contact.label": "Kontakt",
    "contact.title": "Si hei",
    "contact.description": "Åpen for muligheter, samarbeid, og en god prat.",
    "contact.info.title": "La oss snakke",
    "contact.info.desc": "Enten du har et prosjekt, en stilling, eller bare vil ta en kaffe i Bergen — send meg en melding.",
    "contact.channel.email": "E-post",
    "contact.channel.linkedin": "LinkedIn",
    "contact.channel.github": "GitHub",
    "contact.form.name.label": "Navn",
    "contact.form.name.placeholder": "Ditt navn",
    "contact.form.email.label": "E-post",
    "contact.form.email.placeholder": "din@epost.no",
    "contact.form.message.label": "Melding",
    "contact.form.message.placeholder": "Skriv en melding...",
    "contact.form.submit": "Send melding",
    "contact.form.sent": "Sendt!",
    "contact.booking.title": "Book en prat",
    "contact.booking.desc": "Vil du ta en kort prat om et prosjekt, sommerjobb eller samarbeid? Book et tidspunkt som passer deg.",
    "contact.booking.cta.book": "Book tid",
    "contact.booking.cta.email": "Send e-post",
    "contact.booking.link.linkedin": "LinkedIn",
    "contact.booking.link.email": "E-post",
    "contact.booking.link.github": "GitHub",

    // Footer
    "footer.copy": "&copy; 2026 Daniel Eskildsen. Bergen, Norge.",
    "footer.credit": "&copy; 2026 Daniel Eskildsen. Designet og utviklet av meg.",

    // Hamburger / menu
    "hamburger.label": "Meny"
  },

  en: {
    // Nav
    "nav.about": "About",
    "nav.experience": "Experience",
    "nav.skills": "Skills",
    "nav.education": "Education",
    "nav.home": "Home",
    "nav.booking": "Book a meeting",
    "nav.contact": "Contact",

    // Theme toggle
    "theme.toggle.dark": "Switch to light mode",
    "theme.toggle.light": "Switch to dark mode",

    // Hero
    "hero.badge": "MSc Information Technology & Economics",
    "hero.subtitle": "Student at UiB. Open to challenges. Based in Bergen.",
    "hero.cta": "Book a meeting",
    "hero.scroll": "Scroll",

    // Marquee
    "marquee.fotball": "Football",
    "marquee.kretsdommer": "Referee",
    "marquee.forsvaret": "Military",
    "marquee.matematikk": "Mathematics",

    // About
    "about.label": "About me",
    "about.title": "Student, leader, problem solver",
    "about.description": "Ambitious student with both feet firmly on the ground.",
    "about.p1": "I'm a <strong><span id='age-display-en'>21</span>-year-old</strong> student at the University of Bergen, studying <strong>Information Technology and Economics (ITØK)</strong>. With a background from the military and experience as a football referee, private math tutor, and bakery worker — I thrive when my days are full.",
    "about.p2": "When I'm not in lectures or at the gym, you'll find me as a <strong>district referee</strong> on football pitches around Bergen, or involved in <strong>Enigma</strong> — the ITØK student association. Engaged, social, and always ready for new challenges.",
    "about.stat1.label": "Years old",
    "about.stat2.label": "ITØK @ UiB",
    "about.stat3.label": "Military completed",
    "about.stat4.label": "District referee",

    // Experience
    "exp.label": "Experience",
    "exp.title": "Diverse work experience",
    "exp.description": "From the military to the football pitch, from the bakery to math tutoring.",

    "exp.1.date": "March 2025 — present",
    "exp.1.title": "District Referee",
    "exp.1.org": "NFF Hordaland",
    "exp.1.desc": "Refereeing youth and local matches in and around Bergen. Responsible for rule enforcement, conflict management, and rapid decision-making under pressure.",
    "exp.1.tag1": "Football",
    "exp.1.tag2": "NFF",
    "exp.1.tag3": "Leadership",

    "exp.2.date": "2024",
    "exp.2.title": "Military Service",
    "exp.2.org": "Norwegian Armed Forces",
    "exp.2.desc": "Completed military service with weapons certification and fleet maintenance. Developed discipline, teamwork, and ability to perform under demanding conditions.",
    "exp.2.tag1": "Military",
    "exp.2.tag2": "Discipline",
    "exp.2.tag3": "Teamwork",

    "exp.3.date": "June 2022 — present",
    "exp.3.title": "Bakery Worker",
    "exp.3.org": "Baker Brun Vestkanten",
    "exp.3.desc": "Working with customer service, sales, and daily operations at one of Bergen's most renowned bakeries, with experience in efficiency, precision, and customer care in a fast-paced environment.",
    "exp.3.tag1": "Customer service",
    "exp.3.tag2": "Sales",
    "exp.3.tag3": "Bergen",

    "exp.4.date": "September 2023 — present",
    "exp.4.title": "Private Math Tutor",
    "exp.4.org": "Self-employed",
    "exp.4.desc": "Providing private math tutoring for students in secondary and high school. Specialized in high school math.",
    "exp.4.tag1": "Mathematics",
    "exp.4.tag2": "Teaching",
    "exp.4.tag3": "High school",

    "exp.5.date": "March 2026 — present",
    "exp.5.title": "Fanzone Manager",
    "exp.5.org": "Sportsklubben Brann",
    "exp.5.desc": "Organizing atmosphere and activities for supporters on Brann Stadium matchdays. Contributing to creating an engaging and inclusive matchday experience.",
    "exp.5.tag1": "SK Brann",
    "exp.5.tag2": "Events",
    "exp.5.tag3": "Supporters",

    // Skills
    "skills.label": "Skills",
    "skills.title": "Technical & personal",
    "skills.description": "From Python programming to communication on the football pitch.",

    "skills.1.title": "Programming",
    "skills.1.p1": "Python",
    "skills.1.p2": "Algorithms",
    "skills.1.p3": "Data Analysis",
    "skills.1.p4": "Git",
    "skills.1.p5": "HTML/CSS",
    "skills.1.p6": "SQL",

    "skills.2.title": "Academic",
    "skills.2.p1": "Calculus",
    "skills.2.p2": "Discrete Mathematics",
    "skills.2.p3": "Probability",
    "skills.2.p4": "Macroeconomics",
    "skills.2.p5": "Statistics",
    "skills.2.p6": "Economics",

    "skills.3.title": "IT & Security",
    "skills.3.p1": "Network Security",
    "skills.3.p2": "Data Structures",
    "skills.3.p3": "VPN",
    "skills.3.p4": "Cloud (GDrive, OneDrive)",
    "skills.3.p5": "macOS/iOS",

    "skills.4.title": "Football & Sports",
    "skills.4.p1": "District Referee NFF",
    "skills.4.p2": "Rule Knowledge",
    "skills.4.p3": "Conflict Management",
    "skills.4.p4": "Running",
    "skills.4.p5": "Strength Training",

    "skills.5.title": "Personal",
    "skills.5.p1": "Communication",
    "skills.5.p2": "Collaboration",
    "skills.5.p3": "Problem Solving",
    "skills.5.p4": "Time Management",
    "skills.5.p5": "Leadership",

    "skills.6.title": "Languages",
    "skills.6.p1": "Norwegian (native)",
    "skills.6.p2": "English (fluent)",
    "skills.6.p3": "German (basic)",

    // Education
    "edu.label": "Education",
    "edu.title": "Academic journey",
    "edu.date": "2025 — 2030",
    "edu.degree": "MSc Information Technology and Economics",
    "edu.school": "University of Bergen (UiB)",
    "edu.detail1": "Bergen",
    "edu.detail2": "5-year integrated",
    "edu.detail3": "Enigma student association",
    "edu.courses.title": "Key Courses",
    "edu.course1": "Macroeconomics",
    "edu.course2": "Data Structures",
    "edu.course3": "Discrete Mathematics",
    "edu.course4": "Probability Theory",
    "edu.course5": "Network Security",
    "edu.course6": "Monetary Policy",
    "edu.course7": "Real Exchange Rates",
    "edu.video.title": "About the ITØK program at UiB",
    "edu.cta": "Read more about ITØK",

    // Projects
    "nav.travel": "Projects",
    "projects.label": "Projects",
    "projects.title": "What I build",
    "projects.description": "Projects I work on — from web development to data analysis.",
    "projects.soon.title": "Coming soon",
    "projects.soon.sub": "Kommer snart",
    "projects.1.title": "Project 1",
    "projects.1.sub": "Python · Algorithms",
    "projects.2.title": "Project 2",
    "projects.2.sub": "Web · HTML/CSS",
    "projects.3.title": "Project 3",
    "projects.3.sub": "Data Analysis · SQL",

    // Booking
    "booking.label": "Book a meeting",
    "booking.title": "Let's meet",
    "booking.description": "Pick a time that works directly in my calendar.",

    // Academic interests
    "acad.label": "Academic Interests",
    "acad.title": "Intellectual curiosity",
    "acad.description": "Topics I dive deep into — from monetary policy to algorithm optimization.",
    "acad.1.type": "Macroeconomics",
    "acad.1.title": "Monetary policy and interest rate dynamics",
    "acad.1.meta": "Norges Bank, inflation targeting, Taylor rule",
    "acad.2.type": "Market Analysis",
    "acad.2.title": "Arbitrage and market analysis",
    "acad.2.meta": "Securities analysis, stock markets, portfolio optimization",
    "acad.3.type": "Computer Science",
    "acad.3.title": "Algorithms and data structures",
    "acad.3.meta": "Python optimization, complexity analysis, graph algorithms",
    "acad.4.type": "Mathematics",
    "acad.4.title": "Probability theory and statistics",
    "acad.4.meta": "Bayesian inference, stochastic processes, hypothesis testing",

    // GitHub
    "github.title": "GitHub",
    "github.desc": "Check out my projects — from Python algorithms to network experiments.",
    "github.cta": "Go to GitHub",

    // Contact
    "contact.label": "Contact",
    "contact.title": "Say hello",
    "contact.description": "Open for opportunities, collaboration, and a good conversation.",
    "contact.info.title": "Let's talk",
    "contact.info.desc": "Whether you have a project, a position, or just want to grab a coffee in Bergen — send me a message.",
    "contact.channel.email": "Email",
    "contact.channel.linkedin": "LinkedIn",
    "contact.channel.github": "GitHub",
    "contact.form.name.label": "Name",
    "contact.form.name.placeholder": "Your name",
    "contact.form.email.label": "Email",
    "contact.form.email.placeholder": "your@email.com",
    "contact.form.message.label": "Message",
    "contact.form.message.placeholder": "Write a message...",
    "contact.form.submit": "Send message",
    "contact.form.sent": "Sent!",
    "contact.booking.title": "Book a chat",
    "contact.booking.desc": "Would you like a short chat about a project, summer job, or collaboration? Book a time that works for you.",
    "contact.booking.cta.book": "Book a meeting",
    "contact.booking.cta.email": "Send email",
    "contact.booking.link.linkedin": "LinkedIn",
    "contact.booking.link.email": "Email",
    "contact.booking.link.github": "GitHub",

    // Footer
    "footer.copy": "&copy; 2026 Daniel Eskildsen. Bergen, Norway.",
    "footer.credit": "&copy; 2026 Daniel Eskildsen. Designed and developed by me.",

    // Hamburger / menu
    "hamburger.label": "Menu"
  }
};

// Current language state
let currentLang = 'no';

function setLanguage(lang) {
  currentLang = lang;
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('data-lang', lang);

  const dict = translations[lang];
  if (!dict) return;

  // Update all elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key] !== undefined) {
      el.innerHTML = dict[key];
    }
  });

  // Update elements with data-i18n-placeholder
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key] !== undefined) {
      el.setAttribute('placeholder', dict[key]);
    }
  });

  // Update elements with data-i18n-aria
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria');
    if (dict[key] !== undefined) {
      el.setAttribute('aria-label', dict[key]);
    }
  });

  // Update elements with data-i18n-title (iframe titles, etc.)
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.getAttribute('data-i18n-title');
    if (dict[key] !== undefined) {
      el.setAttribute('title', dict[key]);
    }
  });

  // Update the page title
  document.title = lang === 'no'
    ? 'Daniel Eskildsen — IT & Økonomi | Bergen'
    : 'Daniel Eskildsen — IT & Economics | Bergen';

  // Update meta description
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', lang === 'no'
      ? 'Daniel Eskildsen — MSc-student i informasjonsteknologi og økonomi ved UiB. Åpen for utfordringer. Basert i Bergen.'
      : 'Daniel Eskildsen — MSc student in information technology and economics at UiB. Open to challenges. Based in Bergen.');
  }

  // Update the language toggle button text
  const langBtn = document.querySelector('.lang-toggle');
  if (langBtn) {
    langBtn.textContent = lang === 'no' ? 'EN' : 'NO';
    langBtn.setAttribute('aria-label', lang === 'no' ? 'Switch to English' : 'Bytt til norsk');
  }

  // Update the mobile language toggle
  const mobileLangBtn = document.querySelector('.mobile-lang-toggle');
  if (mobileLangBtn) {
    mobileLangBtn.textContent = lang === 'no' ? 'English' : 'Norsk';
  }

  // Update theme toggle aria-label based on current theme
  const themeToggle = document.querySelector('[data-theme-toggle]');
  if (themeToggle) {
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    themeToggle.setAttribute('aria-label', isDark ? dict['theme.toggle.dark'] : dict['theme.toggle.light']);
  }

  window.dispatchEvent(new Event('languagechange'));
}

function toggleLanguage() {
  setLanguage(currentLang === 'no' ? 'en' : 'no');
}
