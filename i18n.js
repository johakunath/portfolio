// Language switch (EN/DE). English is written in index.html and projects.js and is the default.
// German lives here for the page, and in the `de` field of each entry in projects.js for the shelf.
// An element with data-i18n="key" gets DE[key] as its content; data-i18n-alt does the same for alt.
// The choice is kept in localStorage under 'lang'. Nothing else is stored.
(function () {
  var DE = {
    'title': 'Johannes Kunath',
    'skip': 'Zum Inhalt',
    'nav.help': 'Wo ich helfe',
    'nav.case': 'Praxisbeispiel',
    'nav.shelf': 'KI-Projekte',
    'hero.kicker': 'Produktmanager, Berlin',
    'hero.title': 'Ein Produktmanager, viele Modi.',
    'hero.text': 'Ich erkunde, baue, bewerte und verbessere. Über 10 Jahre in Energie und Technologie, und ein Regal voller Nebenprojekte, die zeigen, wie ich arbeite.',
    'hero.shelf': 'Zum Regal',
    'hero.case': 'Zum Praxisbeispiel',
    'box.note': 'Mit Controller, Snowboard, Laptop, Kopfhörern, Koffer, Pfanne und einem Faible für Berlin',
    'box.alt': 'Vinylfigur von Johannes',
    'modes.title': 'Was in der Box steckt',
    'modes.lead': 'Ein End-to-End-Produktmanager mit über 10 Jahren Erfahrung. Ich kümmere mich um das Warum und das Was und baue erste Prototypen, damit Kunden und Stakeholder früh Feedback geben können. Das Wie bleibt bei Entwicklung und Design.',
    'modes.1.t': 'Market Translator',
    'modes.1.p': 'Politik und Wirtschaft studiert, Public Affairs aus der Praxis. Ich übersetze Regulierung, Förderung und Unit Economics in Produktentscheidungen.',
    'modes.2.t': 'Product Builder',
    'modes.2.p': 'Ich baue Prototypen und erste Versionen selbst, mit agentischen KI-Tools wie Claude Code und Codex. Über eine Idee mit funktionierender Version wird schneller entschieden.',
    'modes.3.t': 'Adaptiver Generalist',
    'modes.3.p': 'Jedes Unternehmen brauchte etwas anderes von mir. Ich passe den Prozess an das an, was Produkt und Organisation brauchen. Das zählt noch mehr, seit KI verändert, wie Teams arbeiten.',
    'strip': 'Über 10 Jahre Energie und Technologie bei',
    'useful.title': 'Wo ich den größten Impact habe',
    'useful.1.t': 'Herausfinden, was sich zu bauen lohnt',
    'useful.1.p': 'Product Discovery: ein Wertversprechen, klare Hypothesen, dann Interviews, Experimente, Piloten und Daten, bis die Antwort trägt.',
    'useful.2.t': 'Entscheidungen treffen, die das Management mitträgt',
    'useful.2.p': 'Produktstrategie: Optionen, Zahlen und eine Empfehlung, aufgebaut auf dem, was die Discovery ergeben hat.',
    'useful.3.t': 'Ideen schnell greifbar machen',
    'useful.3.p': 'Ich baue die erste Version selbst, damit Menschen auf etwas Echtes reagieren. Vom Workshop zum MVP in etwa acht Wochen.',
    'useful.4.t': 'Ein neues Produkt in einem regulierten Markt',
    'useful.4.p': 'Von einem unscharfen Bedarf zu einem getesteten Angebot, mit Förderung, Regulierung und Unit Economics von Anfang an.',
    'case.tag': 'Praxisbeispiel, im Pilot',
    'case.title': 'Dekarbonisierungs&shy;fahrplan für Portfolios',
    'case.what': 'Ein Tool, das aus den Gebäudedaten eines Wohnungsportfolios einen gestuften Dekarbonisierungsfahrplan macht.',
    'case.r1.t': 'Problem',
    'case.r1.p': 'Bestandshalter müssen wissen, welche Gebäude sie zuerst angehen und mit welchen Maßnahmen.',
    'case.r2.t': 'Was ich gemacht habe',
    'case.r2.p': 'Vom ersten Workshop zu einem funktionierenden, KI-gestützten MVP, abgestimmt mit Vertrieb, Kundenmanagement und Projektentwicklung.',
    'case.r3.t': 'Stand heute',
    'case.r3.p': 'Im Pilot mit einem Kundenportfolio von rund 30 Gebäuden.',
    'case.w0': 'Woche 0',
    'case.w0.t': 'Erster Stakeholder-Workshop',
    'case.w8': 'Woche 8',
    'case.w8.t': 'Funktionierendes MVP',
    'case.now': 'Heute',
    'case.now.t': 'Pilot mit rund 30 Gebäuden',
    'shelf.title': 'KI-Projekte im Regal',
    'shelf.lead': 'Was ich neben dem Job gebaut habe: Energie-Tools, Utility-Apps und Spiele. Die meisten sind online.',
    'cos.title': 'Eine Branche, vier verschiedene Unternehmen',
    'cos.lead': 'Alle aus Energie und Technologie. Jedes in einer anderen Phase, und jedes brauchte etwas anderes von mir.',
    'cos.corp': 'Konzern',
    'cos.techem.y': '<b>2+ Jahre</b>, seit 2024',
    'cos.techem.p': 'Senior Product Manager für Contracting: Discovery, Prototypen und Piloten für Wohnungsportfolios.',
    'cos.startup': 'Start-up',
    'cos.eigen.y': '<b>2 Jahre 5 Monate</b>, 2021 bis 2024',
    'cos.eigen.p': 'Head of Digital Product bei einem Solarunternehmen, mit eigenem Team.',
    'cos.scale': 'Scale-up',
    'cos.thermondo.y': '<b>6 Jahre</b>, 2015 bis 2021',
    'cos.thermondo.p': 'Kaufmännische und digitale Produktrollen sowie Public Affairs, während das Unternehmen wuchs.',
    'cos.consult': 'Beratung',
    'cos.nymoen.y': '<b>1 Jahr</b>, 2013 bis 2014',
    'cos.nymoen.p': 'Junior Consultant für Stadtwerke, Energieunternehmen und Branchenverbände. Die Firma gehört heute zu conenergy consult.',
    'acc.title': 'Zubehör',
    'acc.lead': 'Was mich außerhalb der Arbeit begleitet.',
    'acc.travel': 'Reisen',
    'acc.family': 'Familie',
    'acc.winter': 'Wintersport',
    'acc.music': 'Musik',
    'acc.cooking': 'Kochen',
    'acc.games': 'Games',
    'quote.by': 'Andre Heeg, Head of Sales bei Thermondo, in einer LinkedIn-Empfehlung',
    'hello.title': 'Kontakt',
    'hello.text': 'Gern zum Austausch über Produkt, Energie und Bauen mit KI.',
    'hello.li': 'Nachricht auf LinkedIn'
  };
  // Shelf labels. Keys are the English values in projects.js.
  var KIND = { 'Energy tool': 'Energie-Tool', 'Concept': 'Konzept', 'Live app': 'Live-App', 'Utility app': 'Utility-App', 'Education': 'Bildung',
    'Game': 'Spiel', 'Kids game': 'Kinderspiel', 'Kids app': 'Kinder-App' };
  var NOTE = { 'Link to come': 'Link folgt', 'Private': 'Privat', 'In progress': 'In Arbeit', 'In review': 'In Prüfung' };
  window.I18N = {
    kind: function (lang, k) { return lang === 'de' && KIND[k] || k; },
    note: function (lang, n) { return lang === 'de' && NOTE[n] || n; },
    open: function (lang) { return lang === 'de' ? 'Öffnen' : 'Open'; }
  };

  var EN = {}, enTitle = document.title;
  var nodes = [].slice.call(document.querySelectorAll('[data-i18n]'));
  var alts = [].slice.call(document.querySelectorAll('[data-i18n-alt]'));
  nodes.forEach(function (n) { EN[n.dataset.i18n] = n.innerHTML; });
  alts.forEach(function (n) { EN['alt:' + n.dataset.i18nAlt] = n.alt; });
  var buttons = [].slice.call(document.querySelectorAll('.lang [data-lang]'));

  function apply(lang) {
    var de = lang === 'de';
    document.documentElement.lang = de ? 'de' : 'en';
    document.title = de ? DE.title : enTitle;
    nodes.forEach(function (n) { var k = n.dataset.i18n; n.innerHTML = de && DE[k] || EN[k]; });
    alts.forEach(function (n) { var k = n.dataset.i18nAlt; n.alt = de && DE[k] || EN['alt:' + k]; });
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    if (window.setShelfLang) window.setShelfLang(lang);
  }
  function saved() { try { return localStorage.getItem('lang'); } catch (e) { return null; } }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      try { localStorage.setItem('lang', b.dataset.lang); } catch (e) {}
      apply(b.dataset.lang);
    });
  });
  if (saved() === 'de') apply('de');
})();
