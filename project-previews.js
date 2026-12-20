const previewContent = document.querySelector('#dialog-content');

const kultLabels = [
  'Lancement', 'Accueil', 'Recherche et filtres', 'Résultats', 'Fiche spectacle', 'Agenda',
  'Salles', 'Favoris', 'Compte', 'Avantages', 'Suggestions', 'Roue surprise', 'Transport'
];

function makeScreens(top, bottom, width, topY, bottomY, height) {
  return [
    ...top.map(x => [x, topY, width, height]),
    ...bottom.map(x => [x, bottomY, width, height])
  ];
}

const deviceSheets = {
  kult: {
    maquettes: {
      file: 'kult-maquettes.webp', width: 1146, height: 727, labels: kultLabels,
      crops: makeScreens([4,167,331,494,666,839], [4,167,331,494,676,839,1002],136,31,401,321)
    },
    wireframes: {
      file: 'kult-wireframes.webp', width: 1156, height: 727, labels: kultLabels,
      crops: makeScreens([14,177,340,503,685,848], [14,177,340,503,685,848,1012],136,31,401,321)
    }
  },
  peche: {
    wireframes: {
      file: 'peche-a-pied.webp', width: 1147, height: 432,
      labels: ['Accueil','Carte des spots','Préparation','Identification','Sécurité','Récapitulatif'],
      crops: makeScreens([4,188,384,580,776,972],[],165,31,0,390)
    }
  }
};

function initializeViewer(viewer) {
  const modes = deviceSheets[viewer.dataset.deviceViewer];
  let mode = Object.keys(modes)[0];
  let current = 0;
  const screens = [...viewer.querySelectorAll('.device')];
  const caption = viewer.querySelector('.preview-caption');
  const overview = viewer.querySelector('.preview-original');

  function render(step = 0) {
    const sheet = modes[mode];
    const total = sheet.crops.length;
    for (const [position, screen] of screens.entries()) {
      const index = (current + position - 1 + total) % total;
      const [x,y,w,h] = sheet.crops[index];
      screen.style.backgroundImage = 'url("assets/' + sheet.file + '")';
      screen.style.backgroundSize = (sheet.width / w * 100) + '% ' + (sheet.height / h * 100) + '%';
      screen.style.backgroundPosition = (x / (sheet.width - w) * 100) + '% ' + (y / (sheet.height - h) * 100) + '%';
    }
    if (step && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const currentScreen = screens[1];
      for (const animation of currentScreen.getAnimations()) animation.cancel();
      currentScreen.animate([
        { transform: 'translate(-50%, -50%) translateX(' + step * 30 + 'px) rotateY(' + step * -22 + 'deg)', opacity: .7 },
        { transform: 'translate(-50%, -50%)', opacity: 1 }
      ], {duration: 210, easing: 'ease-out'});
    }
    caption.textContent = sheet.labels[current] + ' · ' + (current + 1) + ' / ' + total;
    overview.href = 'assets/' + sheet.file;
    for (const button of viewer.querySelectorAll('[data-device-mode]')) {
      button.setAttribute('aria-pressed',String(button.dataset.deviceMode === mode));
    }
  }

  viewer.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.deviceMode) mode = button.dataset.deviceMode;
    const step = Number(button.dataset.screenStep || 0);
    if (step) {
      const total = modes[mode].crops.length;
      current = (current + step + total) % total;
    }
    render(step);
  });
  viewer.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const step = event.key === 'ArrowLeft' ? -1 : 1;
    const total = modes[mode].crops.length;
    current = (current + step + total) % total;
    render(step);
  });
  render();
}

function initializeBrochure(viewer) {
  const foldButton = viewer.querySelector('[data-fold-action]');
  const flipButton = viewer.querySelector('[data-flip-action]');
  const caption = viewer.querySelector('.brochure-caption');
  const actions = ['Ouvrir la couverture','Déplier le dernier volet','Replier le dépliant'];
  const captions = ['Dépliant fermé · Couverture','Couverture ouverte · Deux volets','Dépliant ouvert'];
  let step = 0;
  let side = 'verso';

  function render() {
    viewer.dataset.foldStep = String(step);
    viewer.dataset.paperSide = side;
    foldButton.textContent = actions[step];
    caption.textContent = captions[step] + (step === 2 ? ' · ' + side : '');
    flipButton.hidden = step !== 2;
    flipButton.textContent = side === 'verso' ? 'Retourner au recto' : 'Retourner au verso';
  }

  foldButton.addEventListener('click', () => {
    step = (step + 1) % 3;
    side = 'verso';
    render();
  });
  flipButton.addEventListener('click', () => {
    side = side === 'verso' ? 'recto' : 'verso';
    render();
  });
  render();
}

new MutationObserver(() => {
  const phone = previewContent.querySelector('[data-device-viewer]');
  const paper = previewContent.querySelector('.brochure-viewer');
  if (phone) initializeViewer(phone);
  if (paper) initializeBrochure(paper);
}).observe(previewContent,{childList:true});
