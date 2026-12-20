const inspirationWall = document.querySelector('.inspiration-wall');
const paperDialog = document.querySelector('#project-dialog');
const paperContent = paperDialog.querySelector('#dialog-content');
const wallNotes = [...inspirationWall.querySelectorAll('.color-notes button')];
const projectFilters = [
  ['tout', 'Tout voir'],
  ['graphisme', 'Graphisme'],
  ['web', 'Web'],
  ['audiovisuel', 'Audiovisuel'],
  ['communication', 'Communication']
];

inspirationWall.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || (!button.dataset.panel && !button.dataset.collection)) return;
  const note = button.matches('.little-note') ? button : wallNotes.find(item =>
    button.dataset.panel
      ? item.dataset.panel === button.dataset.panel
      : item.dataset.collection === button.dataset.collection
  );
  const color = note && getComputedStyle(note).getPropertyValue('--sticky').trim();
  paperDialog.style.setProperty('--open-paper', color || '#e9d8bd');
});

new MutationObserver(() => {
  const collection = paperContent.querySelector(':scope > .collection-prints');
  if (!collection || paperContent.querySelector(':scope > .collection-filters')) return;
  const navigation = document.createElement('nav');
  navigation.className = 'collection-filters';
  navigation.setAttribute('aria-label', 'Filtrer les projets');
  for (const [category, label] of projectFilters) {
    const filter = document.createElement('button');
    filter.type = 'button';
    filter.dataset.collection = category;
    filter.textContent = label;
    filter.setAttribute('aria-pressed', String(category === collection.dataset.collection));
    navigation.append(filter);
  }
  collection.before(navigation);
}).observe(paperContent, { childList: true });
