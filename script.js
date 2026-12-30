const tablist = document.querySelector('[role="tablist"]');
const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
const wishPanel = document.querySelector('#wish');
const wishButton = document.querySelector('#wish-button');
const wishText = document.querySelector('#wish-text');
const wishHint = document.querySelector('#wish-hint');
const wishResult = document.querySelector('#wish-result');
const wishStatus = document.querySelector('#wish-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const wishes = [
  'Отправиться в красивое путешествие',
  'Чаще встречаться с близкими',
  'Найти дело, которое вдохновляет',
  'Исполнить давнюю мечту',
  'Научиться чему-то новому',
  'Устроить себе каникулы мечты',
  'Встретить человека, с которым легко',
  'Чаще отдыхать без спешки',
  'Получить радостную новость',
];

let wishIndex = Math.floor(Math.random() * wishes.length);
let wishTimer;
let wishIsStopped = false;
wishText.textContent = wishes[wishIndex];

function advanceWish() {
  wishIndex = (wishIndex + 1) % wishes.length;
  wishText.textContent = wishes[wishIndex];
}

function syncWishTimer() {
  window.clearInterval(wishTimer);
  if (!wishPanel.hidden && !document.hidden && !wishIsStopped && !reducedMotion.matches) {
    wishTimer = window.setInterval(advanceWish, 250);
  }
}

function selectTab(selectedIndex) {
  tabs.forEach((tab, index) => {
    const selected = index === selectedIndex;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[index].hidden = !selected;
  });
  syncWishTimer();
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(index));
});

tablist.addEventListener('keydown', (event) => {
  const index = tabs.indexOf(event.target);
  const destinations = {
    ArrowLeft: (index - 1 + tabs.length) % tabs.length,
    ArrowRight: (index + 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  };
  if (index < 0 || !Object.hasOwn(destinations, event.key)) return;

  event.preventDefault();
  const nextIndex = destinations[event.key];
  selectTab(nextIndex);
  tabs[nextIndex].focus();
});

const greetingForm = document.querySelector('#greeting-form');
const nameField = document.querySelector('#name');

nameField.addEventListener('input', () => nameField.setCustomValidity(''));

greetingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = nameField.value.trim();
  if (!name) {
    nameField.setCustomValidity('Введи своё имя.');
    nameField.reportValidity();
    return;
  }

  document.querySelector('#personal-greeting').textContent = `${name}, с Новым годом!`;
  document.querySelector('#greeting-message').hidden = false;
});

function updateWishHint() {
  const label = reducedMotion.matches ? 'Выбрать желание' : 'Остановить желание';
  wishButton.setAttribute('aria-label', label);
  wishHint.textContent = reducedMotion.matches ? 'Нажми, чтобы выбрать' : 'Нажми, чтобы остановить';
}

wishButton.addEventListener('click', () => {
  if (wishIsStopped) {
    wishIsStopped = false;
    advanceWish();
    wishResult.textContent = '';
    wishStatus.textContent = '';
    updateWishHint();
  } else {
    wishIsStopped = true;
    wishResult.textContent = 'Это желание сбудется в этом году!';
    wishStatus.textContent = `${wishes[wishIndex]}. ${wishResult.textContent}`;
    wishHint.textContent = 'Поймать другое желание';
    wishButton.setAttribute('aria-label', 'Поймать другое желание');
  }
  syncWishTimer();
});

reducedMotion.addEventListener('change', () => {
  if (!wishIsStopped) updateWishHint();
  syncWishTimer();
});

document.addEventListener('visibilitychange', syncWishTimer);
updateWishHint();
