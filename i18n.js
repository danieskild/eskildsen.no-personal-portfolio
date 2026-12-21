// ========= INTERNATIONALIZATION (i18n) =========
const translations = {
  no: {
    // Nav
    "nav.about": "Om meg",
    "nav.experience": "Erfaring",
    "nav.skills": "Ferdigheter",
    "nav.education": "Utdanning",
    "nav.projects": "Prosjekter",
    "nav.contact": "Kontakt",

    // Theme toggle
    "theme.toggle.dark": "Bytt til lys modus",
    "theme.toggle.light": "Bytt til mørkt modus",

    // Hero
    "hero.badge": "MSc informasjonsteknologi og økonomi",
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
    "about.p1": "Jeg er en <strong><span id='age-display'>22</span> år gammel</strong> student ved Universitetet i Bergen, der jeg studerer <strong>informasjonsteknologi og økonomi (ITØK)</strong>. Med bakgrunn fra Forsvaret og erfaring som lærervikar, privatlærer i matematikk, fotballdommer og bakerimedarbeider trives jeg best når dagene er fulle.",
    "about.p2": "Når jeg ikke er på forelesning eller trener, finner du meg på <strong>Brann Stadion</strong> som Fanzone-ansvarlig, eller i <strong>Enigma</strong>, linjeforeningen for ITØK. Engasjert, sosial og alltid klar for nye utfordringer.",
    "about.stat1.label": "År gammel",
    "about.stat2.label": "ITØK @ UiB",
    "about.stat3.label": "Forsvaret fullført",
    "about.stat4.label": "Kretsdommer",

    // Experience
    "exp.label": "Erfaring",
    "exp.title": "Variert arbeidserfaring",
    "exp.description": "Fra militæret til fotballbanen, fra klasserommet til bakeriet.",

    "exp.1.date": "Mars 2026 – nå",
    "exp.1.title": "Fanzone-ansvarlig",
    "exp.1.org": "Sportsklubben Brann",
    "exp.1.desc": "Har det operative ansvaret for fansonen på alle Branns hjemmekamper i Eliteserien og utvalgte kamper i Toppserien, fra forberedelser til gjennomføring. Følger opp klubbens samarbeidspartnere på kampdag.",
    "exp.1.tag1": "Prosjektledelse",
    "exp.1.tag2": "Arrangement",
    "exp.1.tag3": "Partnere",

    "exp.2.date": "Nå",
    "exp.2.title": "Privatlærer i matematikk",
    "exp.2.org": "Selvstendig, Matte med Daniel",
    "exp.2.desc": "Gir privattimer i matte til elever på ungdomsskolen og videregående, fra 8. trinn til R2.",
    "exp.2.tag1": "Matematikk",
    "exp.2.tag2": "Undervisning",
    "exp.2.tag3": "Videregående",

    "exp.3.date": "Mai 2025 – september 2025",
    "exp.3.title": "Flåteoperatør",
    "exp.3.org": "Ryde Technology",
    "exp.3.desc": "Sørget for at elsparkesyklene var trygge og tilgjengelige. Fant og reparerte skadde elsparkesykler, og planla ruter for å få gjort mest mulig i arbeidstiden.",
    "exp.3.tag1": "Drift",
    "exp.3.tag2": "Reparasjon",
    "exp.3.tag3": "Logistikk",

    "exp.4.date": "Mars 2025 – desember 2026",
    "exp.4.title": "Kretsdommer",
    "exp.4.org": "NFF Hordaland",
    "exp.4.desc": "Startet som rekruttdommer og ble kretsdommer i desember 2025. Dømte kamper opp til G19 3. divisjon, og var assistentdommer i G16 1. divisjon.",
    "exp.4.tag1": "Fotball",
    "exp.4.tag2": "NFF",
    "exp.4.tag3": "Lederskap",

    "exp.5.date": "Januar 2025 – mai 2025",
    "exp.5.title": "Lærervikar",
    "exp.5.org": "Bergen kommune",
    "exp.5.desc": "Vikar på 5. trinn. Underviste i matematikk, naturfag og livsmestring, ga spesialundervisning og tilpasset opplegget til elever med ulike behov.",
    "exp.5.tag1": "Undervisning",
    "exp.5.tag2": "Matematikk",
    "exp.5.tag3": "Klasseledelse",

    "exp.6.date": "Januar 2025 – mai 2025",
    "exp.6.title": "Vakt",
    "exp.6.org": "Vestland Korrosjon",
    "exp.6.desc": "Holdt vakt og adgangskontroll under arbeid på militære fartøy, og sørget for at sikkerhetsrutinene ble fulgt.",
    "exp.6.tag1": "Sikkerhet",
    "exp.6.tag2": "Adgangskontroll",
    "exp.6.tag3": "Ansvar",

    "exp.7.date": "Januar 2024 – desember 2024",
    "exp.7.title": "Førstegangstjeneste",
    "exp.7.org": "Forsvaret",
    "exp.7.desc": "Fullført førstegangstjeneste med opplæring i våpenhåndtering, feltsanitet og sikkert samband. Vant til å samarbeide og holde hodet kaldt under krevende forhold.",
    "exp.7.tag1": "Disiplin",
    "exp.7.tag2": "Teamarbeid",
    "exp.7.tag3": "Samband",

    "exp.8.date": "September 2023 – januar 2024",
    "exp.8.title": "Mentor i matematikk",
    "exp.8.org": "Mentor Norge",
    "exp.8.desc": "Hjalp en elev på 10. trinn med å løfte karakteren i matematikk fra 3 til 5, med tilpassede opplegg og tett oppfølging.",
    "exp.8.tag1": "Matematikk",
    "exp.8.tag2": "Mentor",
    "exp.8.tag3": "10. trinn",

    "exp.9.date": "Juni 2022 – nå",
    "exp.9.title": "Bakerimedarbeider",
    "exp.9.org": "Baker Brun Vestkanten",
    "exp.9.desc": "Jobber med salg og kundeservice. Butikken ble årets Baker Brun-butikk i 2024 og månedens butikk flere ganger, og jeg ble Vestkanten-ambassadør i 2023.",
    "exp.9.tag1": "Salg",
    "exp.9.tag2": "Kundeservice",
    "exp.9.tag3": "Årets butikk 2024",

    // Skills
    "skills.label": "Ferdigheter",
    "skills.title": "Teknisk og personlig",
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

    "skills.3.title": "IT og sikkerhet",
    "skills.3.p1": "Nettverkssikkerhet",
    "skills.3.p2": "Datastrukturer",
    "skills.3.p3": "VPN",
    "skills.3.p4": "Webutvikling",
    "skills.3.p5": "KI-verktøy",

    "skills.4.title": "Fotball og sport",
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
    "edu.date": "2025 – 2030",
    "edu.degree": "MSc informasjonsteknologi og økonomi",
    "edu.school": "Universitetet i Bergen (UiB)",
    "edu.detail1": "Bergen",
    "edu.detail2": "5 år integrert",
    "edu.detail3": "Enigma linjeforening",
    "edu.courses.title": "Nøkkelfag",
    "edu.course1": "Makroøkonomi",
    "edu.course2": "Datastrukturer",
    "edu.course3": "Diskret matematikk",
    "edu.course4": "Sannsynlighetsregning",
    "edu.course5": "Nettverkssikkerhet",
    "edu.course6": "Pengepolitikk",
    "edu.course7": "Realvalutakurser",
    "edu.previous": "<strong>2020 – 2023:</strong> Amalie Skram videregående skole, studiespesialisering med realfag",
    "edu.video.title": "Om ITØK-studiet ved UiB",
    "edu.cta": "Les mer om ITØK",

    // Projects
    "projects.label": "Nytt prosjekt",
    "projects.title": "Privatlærer i matematikk i Bergen",
    "projects.1.title": "Matte med Daniel",
    "projects.1.desc": "Trenger du hjelp med matte? Jeg gir privattimer én til én, fra 8. trinn på ungdomsskolen til R2 på videregående. Hver elev får sin egen elevside med timer, oppsummeringer, lekser og øvingsoppgaver, og en plan fram mot prøver og eksamen.",
    "projects.1.tag1": "8.–10. trinn",
    "projects.1.tag2": "1P, 1T og 2P",
    "projects.1.tag3": "R1, R2, S1 og S2",
    "projects.1.cta": "Se privattimer i matte",

    // Academic interests
    "acad.label": "Akademiske interesser",
    "acad.title": "Faglig nysgjerrighet",
    "acad.description": "Temaer jeg fordyper meg i – fra pengepolitikk til algoritmeoptimering.",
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

    // Contact
    "contact.label": "Kontakt",
    "contact.title": "Si hei",
    "contact.description": "Åpen for muligheter, samarbeid og en god prat.",
    "contact.form.name.label": "Navn",
    "contact.form.name.placeholder": "Ditt navn",
    "contact.form.email.label": "E-post",
    "contact.form.email.placeholder": "din@epost.no",
    "contact.form.message.label": "Melding",
    "contact.form.message.placeholder": "Skriv en melding...",
    "contact.form.submit": "Send melding",
    "contact.booking.title": "Book en prat",
    "contact.booking.link.linkedin": "LinkedIn",
    "contact.booking.link.email": "E-post",
    "contact.booking.link.github": "GitHub",

    // Skjema
    "form.name_required": "Skriv inn navnet ditt.",
    "form.name_short": "Navnet må ha minst 2 tegn.",
    "form.name_long": "Navnet er for langt (maks 100 tegn).",
    "form.email_required": "Skriv inn e-postadressen din.",
    "form.email_invalid": "Skriv inn en gyldig e-postadresse.",
    "form.message_required": "Skriv en melding.",
    "form.message_short": "Meldingen må ha minst 10 tegn.",
    "form.message_long": "Meldingen er for lang (maks 2000 tegn).",
    "form.rate_limit": "Du har sendt mange meldinger på kort tid. Prøv igjen om litt.",
    "form.failed": "Kunne ikke sende meldingen. Prøv igjen om litt, eller send en e-post til daniel@eskildsen.no.",
    "form.sent": "Takk! Meldingen er sendt.",

    "nav.skip": "Hopp til innholdet",

    // Footer
    "footer.copy": "&copy; <span class='year'>2026</span> Daniel Eskildsen. Bergen, Norge.",

    // Hamburger / menu
    "hamburger.label": "Meny"
  },

  en: {
    // Nav
    "nav.about": "About",
    "nav.experience": "Experience",
    "nav.skills": "Skills",
    "nav.education": "Education",
    "nav.projects": "Projects",
    "nav.contact": "Contact",

    // Theme toggle
    "theme.toggle.dark": "Switch to light mode",
    "theme.toggle.light": "Switch to dark mode",

    // Hero
    "hero.badge": "MSc Information Technology and Economics",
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
    "about.p1": "I'm a <strong><span id='age-display-en'>22</span>-year-old</strong> student at the University of Bergen, studying <strong>Information Technology and Economics (ITØK)</strong>. With a background from the military and experience as a supply teacher, private math tutor, football referee and sales associate, I thrive when my days are full.",
    "about.p2": "When I'm not in lectures or at the gym, you'll find me at <strong>Brann Stadium</strong> as Fanzone Coordinator, or in <strong>Enigma</strong>, the ITØK student association. Engaged, social and always ready for new challenges.",
    "about.stat1.label": "Years old",
    "about.stat2.label": "ITØK @ UiB",
    "about.stat3.label": "Military service completed",
    "about.stat4.label": "District referee",

    // Experience
    "exp.label": "Experience",
    "exp.title": "Diverse work experience",
    "exp.description": "From the military to the football pitch, from the classroom to the bakery.",

    "exp.1.date": "March 2026 – present",
    "exp.1.title": "Fanzone Coordinator",
    "exp.1.org": "Sportsklubben Brann",
    "exp.1.desc": "Responsible for running the fanzone at all of Brann's home matches in Eliteserien and selected matches in Toppserien, from preparation to execution. Manages the club's commercial partners on matchdays.",
    "exp.1.tag1": "Project management",
    "exp.1.tag2": "Events",
    "exp.1.tag3": "Partners",

    "exp.2.date": "Present",
    "exp.2.title": "Private Math Tutor",
    "exp.2.org": "Self-employed, Matte med Daniel",
    "exp.2.desc": "One-to-one math tutoring for students in lower and upper secondary school, from 8th grade to R2.",
    "exp.2.tag1": "Mathematics",
    "exp.2.tag2": "Teaching",
    "exp.2.tag3": "Upper secondary",

    "exp.3.date": "May 2025 – September 2025",
    "exp.3.title": "Fleet Operator",
    "exp.3.org": "Ryde Technology",
    "exp.3.desc": "Kept e-scooters safe and available. Found and repaired damaged scooters, and planned routes to get the most done within working hours.",
    "exp.3.tag1": "Operations",
    "exp.3.tag2": "Repairs",
    "exp.3.tag3": "Logistics",

    "exp.4.date": "March 2025 – December 2026",
    "exp.4.title": "District Referee",
    "exp.4.org": "NFF Hordaland",
    "exp.4.desc": "Started as a recruit referee and became a district referee in December 2025. Refereed matches up to boys' U19 division 3, and was assistant referee in boys' U16 division 1.",
    "exp.4.tag1": "Football",
    "exp.4.tag2": "NFF",
    "exp.4.tag3": "Leadership",

    "exp.5.date": "January 2025 – May 2025",
    "exp.5.title": "Supply Teacher",
    "exp.5.org": "City of Bergen",
    "exp.5.desc": "Substitute teacher for 5th grade. Taught mathematics, natural sciences, life skills and special education, and adapted lessons to students with different needs.",
    "exp.5.tag1": "Teaching",
    "exp.5.tag2": "Mathematics",
    "exp.5.tag3": "Classroom management",

    "exp.6.date": "January 2025 – May 2025",
    "exp.6.title": "Security Guard",
    "exp.6.org": "Vestland Korrosjon",
    "exp.6.desc": "Kept watch and controlled access during work on military vessels, and made sure security procedures were followed.",
    "exp.6.tag1": "Security",
    "exp.6.tag2": "Access control",
    "exp.6.tag3": "Responsibility",

    "exp.7.date": "January 2024 – December 2024",
    "exp.7.title": "Military Service",
    "exp.7.org": "Norwegian Armed Forces",
    "exp.7.desc": "Completed military service with training in weapons handling, field sanitation and secure communications. Used to working as a team and staying calm under demanding conditions.",
    "exp.7.tag1": "Discipline",
    "exp.7.tag2": "Teamwork",
    "exp.7.tag3": "Communications",

    "exp.8.date": "September 2023 – January 2024",
    "exp.8.title": "Math Mentor",
    "exp.8.org": "Mentor Norge",
    "exp.8.desc": "Helped a 10th grade student raise their math grade from 3 to 5 (out of 6), with tailored plans and close follow-up.",
    "exp.8.tag1": "Mathematics",
    "exp.8.tag2": "Mentoring",
    "exp.8.tag3": "10th grade",

    "exp.9.date": "June 2022 – present",
    "exp.9.title": "Sales Associate",
    "exp.9.org": "Baker Brun Vestkanten",
    "exp.9.desc": "Working with sales and customer service. The store was named Baker Brun store of the year in 2024 and store of the month several times, and I became a Vestkanten ambassador in 2023.",
    "exp.9.tag1": "Sales",
    "exp.9.tag2": "Customer service",
    "exp.9.tag3": "Store of the year 2024",

    // Skills
    "skills.label": "Skills",
    "skills.title": "Technical and personal",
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

    "skills.3.title": "IT and Security",
    "skills.3.p1": "Network Security",
    "skills.3.p2": "Data Structures",
    "skills.3.p3": "VPN",
    "skills.3.p4": "Web Development",
    "skills.3.p5": "AI Tools",

    "skills.4.title": "Football and Sports",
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
    "edu.date": "2025 – 2030",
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
    "edu.previous": "<strong>2020 – 2023:</strong> Amalie Skram Upper Secondary School, science and mathematics",
    "edu.video.title": "About the ITØK program at UiB",
    "edu.cta": "Read more about ITØK",

    // Projects
    "projects.label": "New project",
    "projects.title": "Private math tutor in Bergen",
    "projects.1.title": "Matte med Daniel",
    "projects.1.desc": "Need help with math? I offer one-to-one tutoring from 8th grade through upper secondary school (R2). Each student gets their own page with lessons, summaries, homework and practice problems, plus a plan leading up to tests and exams.",
    "projects.1.tag1": "Grades 8–10",
    "projects.1.tag2": "1P, 1T and 2P",
    "projects.1.tag3": "R1, R2, S1 and S2",
    "projects.1.cta": "See math tutoring",

    // Academic interests
    "acad.label": "Academic Interests",
    "acad.title": "Intellectual curiosity",
    "acad.description": "Topics I dive deep into – from monetary policy to algorithm optimization.",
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

    // Contact
    "contact.label": "Contact",
    "contact.title": "Say hello",
    "contact.description": "Open to opportunities, collaboration and a good conversation.",
    "contact.form.name.label": "Name",
    "contact.form.name.placeholder": "Your name",
    "contact.form.email.label": "Email",
    "contact.form.email.placeholder": "your@email.com",
    "contact.form.message.label": "Message",
    "contact.form.message.placeholder": "Write a message...",
    "contact.form.submit": "Send message",
    "contact.booking.title": "Book a chat",
    "contact.booking.link.linkedin": "LinkedIn",
    "contact.booking.link.email": "Email",
    "contact.booking.link.github": "GitHub",

    // Form
    "form.name_required": "Please enter your name.",
    "form.name_short": "Your name must be at least 2 characters.",
    "form.name_long": "Your name is too long (max 100 characters).",
    "form.email_required": "Please enter your email address.",
    "form.email_invalid": "Please enter a valid email address.",
    "form.message_required": "Please write a message.",
    "form.message_short": "Your message must be at least 10 characters.",
    "form.message_long": "Your message is too long (max 2000 characters).",
    "form.rate_limit": "You have sent many messages in a short time. Please try again later.",
    "form.failed": "Could not send the message. Please try again shortly, or email daniel@eskildsen.no.",
    "form.sent": "Thank you! Your message has been sent.",

    "nav.skip": "Skip to content",

    // Footer
    "footer.copy": "&copy; <span class='year'>2026</span> Daniel Eskildsen. Bergen, Norway.",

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

  document.title = lang === 'no'
    ? 'Daniel Eskildsen – ITØK-student og privatlærer i matematikk i Bergen'
    : 'Daniel Eskildsen – IT & Economics student and math tutor in Bergen';

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', lang === 'no'
      ? 'Daniel Eskildsen studerer informasjonsteknologi og økonomi ved UiB og er privatlærer i matematikk i Bergen. Privattimer i matte for ungdomsskole og videregående.'
      : 'Daniel Eskildsen studies information technology and economics at the University of Bergen and is a private math tutor for lower and upper secondary students in Bergen.');
  }

  // Update the language toggle button text
  const langBtn = document.querySelector('.lang-toggle');
  if (langBtn) {
    langBtn.textContent = lang === 'no' ? 'EN' : 'NO';
    langBtn.setAttribute('aria-label', lang === 'no' ? 'EN – Switch to English' : 'NO – Bytt til norsk');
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
  try { localStorage.setItem('lang', currentLang); } catch {}
}
