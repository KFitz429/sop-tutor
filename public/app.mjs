import { library, lookup, metrics } from './library.mjs';

const $ = (selector) => document.querySelector(selector);
const history = [];
const views = [
  [
    'Learner',
    'graduation-cap',
    'Learning desk',
    'Ask the SOP Tutor',
    'Get a cited answer or flag a gap in the procedures.',
  ],
  [
    'Trainer',
    'users',
    'Trainer desk',
    'Flagged gaps',
    'Review questions the Demo SOPs couldn’t answer in this session.',
  ],
  [
    'Admin',
    'chart-column',
    'Admin dashboard',
    'Session overview',
    'See how often the Demo SOPs answered a question with a citation.',
  ],
];

function icon(name) {
  return '<svg aria-hidden="true"><use href="/icons.svg#' + name + '"/></svg>';
}

function button(parent, html, onClick) {
  const element = document.createElement('button');
  element.innerHTML = html;
  element.onclick = onClick;
  $(parent).append(element);
  return element;
}

function switchView(view) {
  $('#eyebrow').textContent = view[2];
  $('h1').textContent = view[3];
  $('#intro').textContent = view[4];
  views.forEach((item, index) => {
    $('#' + item[0].toLowerCase()).hidden = item !== view;
    $('nav').children[index].setAttribute('aria-pressed', item === view);
  });
  if (view[0] === 'Trainer') showGaps();
  if (view[0] === 'Admin') showMetrics();
}

function openDoc(doc, target) {
  $('#title').textContent = doc.name;
  $('article').replaceChildren();
  doc.sections.forEach((section, i) => {
    const block = document.createElement('section');
    if (target === section) block.className = 'highlight';
    block.innerHTML =
      '<strong>§' +
      (library.indexOf(doc) + 1) +
      '.' +
      (i + 1) +
      ' · ' +
      section.title +
      '</strong><p>' +
      section.text +
      '</p>';
    $('article').append(block);
  });
  $('dialog').showModal();
}
$('#close').onclick = () => $('dialog').close();

function ask(question) {
  const result = lookup(question);
  history.push({ question, result });
  $('#question').value = '';
  const area = $('#answer');
  area.innerHTML = '<p class="query"></p><div class="response"></div>';
  $('.query').textContent = question;
  const panel = $('.response');
  if (!result) {
    panel.classList.add('gap');
    panel.innerHTML =
      '<strong>' +
      icon('flag') +
      'Gap flagged</strong><p>I couldn’t find a Demo SOP section that covers this question. I’ve flagged it for trainer review.</p>';
    button('.response', 'View trainer queue' + icon('arrow-up-right'), () =>
      switchView(views[1]),
    );
    return;
  }
  panel.innerHTML =
    '<strong>' +
    icon('circle-check') +
    'Cited answer</strong><p>' +
    result.section.text +
    '</p>';
  button(
    '.response',
    icon('book-open') +
      result.citation +
      ' · ' +
      result.section.title +
      icon('arrow-up-right'),
    () => openDoc(result.doc, result.section),
  );
}

$('form').onsubmit = (event) => {
  event.preventDefault();
  const question = $('#question').value.trim();
  if (question) ask(question);
};

function showGaps() {
  const gaps = history.filter((entry) => !entry.result).reverse();
  $('#trainer').innerHTML = '<h2>Review queue (' + gaps.length + ')</h2>';
  if (!gaps.length)
    $('#trainer').insertAdjacentHTML(
      'beforeend',
      '<p>No flagged questions yet.</p>',
    );
  gaps.forEach((entry) => {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML =
      icon('flag') + '<strong></strong><small>Needs review</small>';
    row.querySelector('strong').textContent = entry.question;
    $('#trainer').append(row);
  });
}

function showMetrics() {
  const labels = [
    'Questions asked',
    'Answered with citation',
    'Gaps flagged',
    'Gap rate',
  ];
  const icons = ['circle-help', 'circle-check', 'flag', 'chart-column'];
  $('#admin').innerHTML = metrics(history)
    .map(
      (value, i) =>
        '<div class="card">' +
        icon(icons[i]) +
        '<h2>' +
        labels[i] +
        '</h2><div class="number">' +
        value +
        '</div></div>',
    )
    .join('');
}

views.forEach((view) =>
  button('nav', icon(view[1]) + view[0], () => switchView(view)),
);
library.forEach((doc, i) => {
  const label =
    '<span>' +
    icon(doc.icon) +
    '</span><div>' +
    doc.name +
    '<em>Demo SOP 0' +
    (i + 1) +
    ' · 2 sections</em></div>';
  button('#docs', label + icon('chevron-right'), () => openDoc(doc));
});
for (const prompt of [
  'How do I request VPN access?',
  'When is my expense report due?',
  'Can I keep my laptop?',
]) {
  button('.examples', prompt, () => ask(prompt));
}
$('#answer').innerHTML =
  '<div class="empty">' +
  icon('book-open') +
  '<p>Choose a question above or type your own.</p></div>';
switchView(views[0]);
