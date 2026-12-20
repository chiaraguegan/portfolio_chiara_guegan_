const dialog = document.querySelector('#project-dialog');
const content = document.querySelector('#dialog-content');
const close = dialog.querySelector('.dialog-close');
const back = dialog.querySelector('.gallery-back');
const prints = document.querySelector('#project-prints');
const categories = {
  tout: 'Les ' + prints.content.children.length + ' projets',
  web: 'Web',
  graphisme: 'Graphisme',
  audiovisuel: 'Audiovisuel',
  communication: 'Communication',
  voyages: 'Voyages'
};
let opener;
let collection;
let selectedProject;

function reveal(button) {
  back.hidden = !selectedProject;
  if (!dialog.open) {
    opener = button;
    dialog.showModal();
  }
  dialog.scrollTop = 0;
  close.focus({ preventScroll: true });
}

function openCollection(category, button) {
  const title = document.createElement('h2');
  title.id = 'dialog-title';
  title.className = 'collection-title';
  title.textContent = categories[category];

  const grid = document.createElement('div');
  grid.className = 'collection-prints';
  grid.dataset.collection = category;
  for (const card of prints.content.children) {
    if (category === 'tout' || card.dataset.category.split(/\s+/).includes(category)) {
      grid.append(card.cloneNode(true));
    }
  }

  collection = category;
  const previousProject = selectedProject;
  selectedProject = undefined;
  content.replaceChildren(title, grid);
  reveal(button);
  if (previousProject) grid.querySelector('[data-project="' + previousProject + '"] button')?.focus();
}

function openDetail(id, button) {
  const template = document.getElementById('detail-' + id);
  if (!template) return;
  selectedProject = button.closest('#dialog-content') ? id : undefined;
  content.replaceChildren(template.content.cloneNode(true));
  reveal(button);
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.collection) openCollection(button.dataset.collection, button);
  if (button.dataset.panel) openDetail(button.dataset.panel, button);
  if (button.matches('.project-open')) openDetail(button.closest('.project-card').dataset.project, button);
});

back.addEventListener('click', () => openCollection(collection, opener));
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  content.replaceChildren();
  collection = undefined;
  selectedProject = undefined;
  opener?.focus({ preventScroll: true });
});

// Le retour du focus après fermeture ne doit pas agrandir les photos.
for (const item of document.querySelectorAll('.fridge-collage button.photo-slot, .fridge-collage .wall-identity')) {
  item.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') item.classList.add('contact-hover');
  });
  const reset = () => item.classList.remove('contact-hover');
  item.addEventListener('pointerleave', reset);
  item.addEventListener('click', reset);
}
