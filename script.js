const navToggle=document.querySelector('.nav-toggle');const navLinks=document.querySelector('.nav-links');navToggle.addEventListener('click',()=>{const open=navToggle.getAttribute('aria-expanded')==='true';navToggle.setAttribute('aria-expanded',String(!open));navLinks.classList.toggle('open',!open)});navLinks.addEventListener('click',e=>{if(e.target.matches('a')){navLinks.classList.remove('open');navToggle.setAttribute('aria-expanded','false')}});
const coins=[...document.querySelectorAll('.coin')];const jar=document.querySelector('#jar-coins');const status=document.querySelector('#account-status');const unlock=document.querySelector('#unlock');let count=0;coins.forEach(coin=>coin.addEventListener('click',()=>{if(coin.classList.contains('used'))return;coin.classList.add('used');const mini=document.createElement('span');mini.className='mini-coin';mini.textContent=coin.dataset.value;jar.append(mini);count++;status.innerHTML=`情感餘額：<strong>${count}</strong>／${coins.length}`;if(count===coins.length)unlock.hidden=false}));document.querySelector('#reset-coins').addEventListener('click',()=>{coins.forEach(c=>c.classList.remove('used'));jar.replaceChildren();count=0;status.innerHTML=`情感餘額：<strong>0</strong>／${coins.length}`;unlock.hidden=true;coins[0].focus()});
const tabs=[...document.querySelectorAll('[role="tab"]')];tabs.forEach((tab,index)=>{tab.addEventListener('click',()=>activateTab(index));tab.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const next=e.key==='ArrowRight'?(index+1)%tabs.length:(index-1+tabs.length)%tabs.length;activateTab(next);tabs[next].focus()})});function activateTab(index){tabs.forEach((tab,i)=>{const selected=i===index;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;document.querySelector(`#${tab.getAttribute('aria-controls')}`).hidden=!selected})}
const actionOptions = document.querySelector('.action-options');
const copyText = document.querySelector('#action-copy-text');
const copyStatus = document.querySelector('#copy-status');

actionOptions.addEventListener('change', () => {
  copyText.hidden = true;
  copyStatus.textContent = '';
});

document.querySelector('#copy-action').addEventListener('click', async () => {
  const selected = [...actionOptions.querySelectorAll('input:checked')];
  if (!selected.length) {
    copyStatus.textContent = '請先勾選至少一個微行動。';
    return;
  }

  const lines = selected.map((option, index) => {
    return `${index + 1}. ${option.nextElementSibling.textContent}`;
  });
  copyText.value = ['我的明日微行動', ...lines].join('\n');

  try {
    await navigator.clipboard.writeText(copyText.value);
    copyStatus.textContent = `已複製 ${selected.length} 個微行動。`;
  } catch {
    copyText.hidden = false;
    copyText.focus();
    copyText.select();
    copyStatus.textContent = '已選取清單，可手動複製。';
  }
});

const eventPhotoView = document.querySelector('#event-photo-view');
const enlargedPhoto = eventPhotoView.querySelector('img');
let photoTrigger;
document.querySelectorAll('main a:has(> img)').forEach(link => {
  link.classList.add('photo-zoom-trigger');
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    photoTrigger = link;
    enlargedPhoto.src = link.href;
    enlargedPhoto.alt = link.querySelector('img').alt;
    eventPhotoView.showModal();
  });
});
eventPhotoView.addEventListener('click', event => {
  if (event.target === eventPhotoView || event.target === enlargedPhoto || event.target.closest('button')) {
    eventPhotoView.close();
  }
});
eventPhotoView.addEventListener('close', () => photoTrigger?.focus({ preventScroll: true }));

const constellation = document.querySelector('.class-constellation');
const peerWalk = document.querySelector('#peer-walk');
const peerForm = document.querySelector('#peer-method-form');
const peerInput = document.querySelector('#peer-method');
const peerMethods = document.querySelector('#peer-methods');
const peerGoal = document.querySelector('#peer-goal');
const peerProgress = document.querySelector('#peer-progress');
const peerAdd = peerForm.querySelector('[type="submit"]');
const initialPeerPrompt = peerProgress.textContent;
const peerDistances = [9, 21, 33, 42];

function updatePeerWalk() {
  const count = peerMethods.children.length;
  const position = peerDistances[count];
  peerWalk.style.setProperty('--peer-left', `${position}%`);
  peerWalk.style.setProperty('--peer-right', `${100 - position}%`);
  const complete = count === 3;
  peerGoal.hidden = !complete;
  peerInput.disabled = complete;
  peerAdd.disabled = complete;
  peerProgress.textContent = complete
    ? '同理、和解！試著用剛才想出的方法，商量彼此都能接受的下一步。'
    : count ? `已加入 ${count} 個方法，兩個小人更靠近了。` : initialPeerPrompt;
}

peerForm.addEventListener('submit', event => {
  event.preventDefault();
  const method = peerInput.value.trim();
  if (!method || peerMethods.children.length >= 3) return;
  const entry = document.createElement('li');
  entry.textContent = method;
  peerMethods.append(entry);
  peerInput.value = '';
  updatePeerWalk();
  if (!peerInput.disabled) peerInput.focus();
  else peerForm.querySelector('[type="reset"]').focus();
});

peerForm.addEventListener('reset', () => {
  peerMethods.replaceChildren();
  updatePeerWalk();
  peerInput.focus();
});
const stars = [...constellation.querySelectorAll('button')];
const starConnections = [...constellation.querySelectorAll('line')];
const constellationStatus = document.querySelector('#constellation-status');

stars.forEach((star, index) => {
  star.addEventListener('click', () => {
    const isLit = star.getAttribute('aria-pressed') === 'true';
    star.setAttribute('aria-pressed', String(!isLit));
    const litCount = stars.filter(item => item.getAttribute('aria-pressed') === 'true').length;
    starConnections[index].setAttribute('visibility', isLit ? 'hidden' : 'visible');
    constellationStatus.textContent = litCount === stars.length
      ? '每顆星都亮了，這是我們一起畫出的班級星座。'
      : `已點亮 ${litCount}／${stars.length} 顆星。`;
  });
});
