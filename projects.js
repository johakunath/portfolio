// The shelf. One entry per project, in display order.
// shot: cover still, 960x600, in assets/shots/. Leave '' to show a plain tile with the title.
// clip: optional teaser, MP4 960x600, 6 to 8 s, no audio, in assets/clips/. Plays on hover.
// url:  live link. Leave '' and set note instead ("Link to come", "Private", "In progress").
// repo: GitHub repo the captures come from (used by docs/CAPTURE-PROMPT.md).
window.PROJECTS = [
  { slug: 'isfp', title: 'iSFP-Schnellcheck', desc: 'Renovation roadmap for single-family homes, with costs and subsidies.', kind: 'Energy tool', shot: 'assets/shots/isfp.jpg', clip: 'assets/clips/isfp.mp4', url: 'https://johakunath.github.io/iSFP-Schnellcheck/', note: '', repo: 'johakunath/iSFP-Schnellcheck' },
  { slug: 'radar', title: 'Köpenick Kiezradar', desc: 'Local radar that summarises public announcements with AI.', kind: 'Live app', shot: 'assets/shots/radar.jpg', clip: 'assets/clips/radar.mp4', url: 'https://koepenick-kiezradar.vercel.app/', note: '', repo: 'johakunath/Koepenick-Kiezradar' },
  { slug: 'ruin', title: 'Ruinenstadt Berlin', desc: '3D loot action game in a Berlin after the collapse.', kind: 'Game', shot: 'assets/shots/ruin.jpg', clip: '', url: 'https://johakunath.github.io/Ruinenstadt-Berlin/', note: '', repo: 'johakunath/Ruinenstadt-Berlin' },
  { slug: 'chip', title: 'Silicon Dawn', desc: 'Strategy game about the infrastructure behind AI.', kind: 'Game', shot: 'assets/shots/chip.jpg', clip: '', url: 'https://johakunath.github.io/Silicon-Dawn/', note: '', repo: 'johakunath/Silicon-Dawn' },
  { slug: 'contract', title: 'Contracting concept site', desc: 'Decarbonisation as a service for housing portfolios.', kind: 'Concept', shot: 'assets/shots/contract.jpg', clip: 'assets/clips/contract.mp4', url: 'https://johakunath.github.io/Contracting-Demo-Website/', note: '', repo: 'johakunath/Contracting-Demo-Website' },
  { slug: 'beton', title: 'Betongold Tycoon', desc: 'Property, family and opportunity cost as a game.', kind: 'Game', shot: 'assets/shots/beton.jpg', clip: 'assets/clips/beton.mp4', url: 'https://johakunath.github.io/betongold-tycoon/', note: '', repo: 'johakunath/betongold-tycoon' },
  { slug: 'waerme', title: 'Wärmewende Tycoon', desc: 'Reach the heat-transition targets without going bankrupt.', kind: 'Game', shot: 'assets/shots/waerme.jpg', clip: 'assets/clips/waerme.mp4', url: 'https://johakunath.github.io/WaermewendeTycoon/', note: '', repo: 'johakunath/WaermewendeTycoon' },
  { slug: 'malen', title: 'Ich will malen', desc: 'Painting and puzzle studio for preschoolers.', kind: 'Kids game', shot: 'assets/shots/malen.jpg', clip: 'assets/clips/malen.mp4', url: 'https://johakunath.github.io/Ichwillmalen/', note: '', repo: 'johakunath/Ichwillmalen' },
  { slug: 'vessel', title: 'Vessel', desc: 'Liquid sort puzzle with daily challenges.', kind: 'Game', shot: 'assets/shots/vessel.jpg', clip: 'assets/clips/vessel.mp4', url: 'https://johakunath.github.io/Bottlesort/', note: '', repo: 'johakunath/Bottlesort' },
  { slug: 'value', title: 'Wertsteigerung estimator', desc: 'Estimates how the value of a property could develop.', kind: 'Utility app', shot: 'assets/shots/value.jpg', clip: 'assets/clips/value.mp4', url: 'https://johakunath.github.io/Appreciation-estimator/', note: '', repo: 'johakunath/Appreciation-estimator' },
  { slug: 'recipe', title: 'Recipe Compass', desc: 'What to cook tonight, from our family recipes.', kind: 'Utility app', shot: 'assets/shots/recipe.jpg', clip: 'assets/clips/recipe.mp4', url: '', note: 'Link to come', repo: 'johakunath/recipe-compass' },
  { slug: 'winzig', title: 'Winzig im Altbau', desc: 'Survival crafting at two centimetres tall.', kind: 'Game', shot: '', clip: '', url: '', note: 'Link to come', repo: '' },
  { slug: 'kart', title: 'Toy Kart Racer', desc: 'Couch racer with my kids’ own toys as drivers.', kind: 'Kids game', shot: 'assets/shots/kart.jpg', clip: '', url: '', note: 'In progress', repo: 'johakunath/toy-racer' },
  { slug: 'finance', title: 'Finance dashboard', desc: 'Household finance dashboard.', kind: 'Utility app', shot: '', clip: '', url: '', note: 'Private', repo: 'johakunath/PersonalFinanceDashboard' }
];
