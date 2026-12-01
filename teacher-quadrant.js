const teacherBoard = document.querySelector('.teacher-quadrant-board');
const teacherPool = document.querySelector('#teacher-task-pool');
const teacherCards = [...teacherPool.children];
const teacherStatus = document.querySelector('#teacher-quadrant-status');
let selectedTeacherCard;

function selectTeacherCard(card) {
  selectedTeacherCard?.setAttribute('aria-pressed', 'false');
  selectedTeacherCard = card;
  card?.setAttribute('aria-pressed', 'true');
}

function placeTeacherCard(list, destination, focusCard = false) {
  if (!selectedTeacherCard) {
    teacherStatus.textContent = '請先選一張工作卡。';
    return;
  }
  const card = selectedTeacherCard;
  list.append(card);
  selectTeacherCard(null);
  teacherStatus.textContent = `「${card.textContent}」已移到${destination}。`;
  if (focusCard) card.focus();
}

teacherCards.forEach((card, index) => {
  card.addEventListener('click', () => {
    selectTeacherCard(selectedTeacherCard === card ? null : card);
    teacherStatus.textContent = selectedTeacherCard
      ? `已選取「${card.textContent}」，請選擇要放的位置。`
      : '已取消選取。';
  });
  card.addEventListener('dragstart', event => {
    selectTeacherCard(card);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('application/x-teacher-task', String(index));
  });
});

teacherBoard.querySelectorAll('.teacher-zone, .teacher-quadrant-pool').forEach(zone => {
  const list = zone.querySelector('.teacher-task-list');
  const destination = zone.querySelector('h3').textContent;
  zone.querySelector('.teacher-place')?.addEventListener('click', () => {
    placeTeacherCard(list, destination, true);
  });
  zone.addEventListener('dragover', event => {
    if (event.dataTransfer.types.includes('application/x-teacher-task')) event.preventDefault();
  });
  zone.addEventListener('drop', event => {
    const index = event.dataTransfer.getData('application/x-teacher-task');
    if (!index || !teacherCards[Number(index)]) return;
    event.preventDefault();
    selectTeacherCard(teacherCards[Number(index)]);
    placeTeacherCard(list, destination);
  });
});

document.querySelector('#teacher-unplace').addEventListener('click', () => {
  placeTeacherCard(teacherPool, '待分類工作', true);
});
document.querySelector('#teacher-auto-classify').addEventListener('click', () => {
  const zones = [...teacherBoard.querySelectorAll('.teacher-zone .teacher-task-list')];
  const suggestedGroups = [
    teacherCards.slice(0, 4),
    teacherCards.slice(4, 8),
    teacherCards.slice(11),
    teacherCards.slice(8, 11),
  ];
  suggestedGroups.forEach((cards, index) => zones[index].append(...cards));
  selectTeacherCard(null);
  teacherStatus.textContent = '已依照目前情境完成建議分類，仍可移動卡片。';
});
document.querySelector('#teacher-reset').addEventListener('click', () => {
  teacherPool.append(...teacherCards);
  selectTeacherCard(null);
  teacherStatus.textContent = '所有工作卡已回到待分類區。';
});
