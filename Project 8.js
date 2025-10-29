const contactsData = [
  { id: 'c1', name: 'Nishu', avatar: 'N', subtitle: 'CS Club', last: 'Ready for the fest?' },
  { id: 'c2', name: 'Placement Cell', avatar: 'PC', subtitle: 'Announcements', last: 'New drive on Friday' },
  { id: 'c3', name: 'Rohan', avatar: 'R', subtitle: 'Friend', last: 'Sent you notes.' },
  { id: 'c4', name: 'Sana', avatar: 'S', subtitle: 'Literary Club', last: 'Poetry meet at 5pm' },
];

let activeContact = null;
const contactsEl = document.getElementById('contacts');
const messagesEl = document.getElementById('messages');
const messagesWrap = document.getElementById('messages-wrap');
const emptyStateEl = document.getElementById('empty-state');
const chatName = document.getElementById('chat-name');
const chatAvatar = document.getElementById('chat-avatar');
const chatStatus = document.getElementById('chat-status');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const contactSearch = document.getElementById('contact-search');
const themeToggle = document.getElementById('theme-toggle');

const state = {
  messages: {}, // messages per contact id
};

// load theme
(function initTheme(){
  const saved = localStorage.getItem('cv_theme');
  if(saved === 'dark') document.body.classList.add('dark');
})();

// populate contacts
function renderContacts(filter='') {
  contactsEl.innerHTML = '';
  const list = contactsData
    .filter(c => (c.name + ' ' + c.subtitle + ' ' + c.last).toLowerCase().includes(filter.toLowerCase()));
  list.forEach(c=>{
    const item = document.createElement('div');
    item.className = 'contact' + (activeContact === c.id ? ' active' : '');
    item.dataset.id = c.id;
    item.innerHTML = `
      <div class="c-avatar" style="background: linear-gradient(135deg,#${hashColor(c.id)} , #${hashColor(c.id,60)} )">${c.avatar}</div>
      <div class="c-body">
        <h3>${c.name}</h3>
        <p>${c.subtitle} · <span class="muted">${c.last}</span></p>
      </div>
    `;
    item.addEventListener('click', ()=> selectContact(c.id));
    contactsEl.appendChild(item);
  });
}

// color helper
function hashColor(text, shift=0){
  let h=0; for(let i=0;i<text.length;i++){ h = text.charCodeAt(i) + ((h<<5)-h); }
  const c = (h + shift).toString(16).replace('-', 'a').slice(0,6).padEnd(6,'6');
  return c;
}

function selectContact(id){
  activeContact = id;
  document.querySelectorAll('.contact').forEach(el=>el.classList.remove('active'));
  const el = document.querySelector(`.contact[data-id="${id}"]`);
  if(el) el.classList.add('active');

  const data = contactsData.find(c=>c.id===id);
  chatName.textContent = data.name;
  chatAvatar.textContent = data.avatar;
  chatStatus.textContent = data.subtitle;

  emptyStateEl.style.display = 'none';
  messagesEl.innerHTML = '';
  const msgs = state.messages[id] || getSampleMessages(id);
  state.messages[id] = msgs;
  msgs.forEach(m => appendMessage(m));
  scrollToBottom();
}

function getSampleMessages(id){
  const sample = [
    { from: 'them', text: 'Hey! How are you?', time: timeNowSec(-120) },
    { from: 'me', text: 'I am good — preparing for placements.', time: timeNowSec(-110) },
    { from: 'them', text: 'Awesome. There is a drive next week.', time: timeNowSec(-90) },
  ];
  return sample;
}

function appendMessage(msg){
  const li = document.createElement('li');
  li.className = 'msg ' + (msg.from === 'me' ? 'outgoing' : 'incoming');
  li.innerHTML = `
    <div class="text">${escapeHtml(msg.text)}</div>
    <span class="meta">${formatTime(msg.time)}</span>
  `;
  messagesEl.appendChild(li);
}

function timeNowSec(offset=0){
  return Date.now() + (offset*1000);
}

function formatTime(ms){
  const d = new Date(ms);
  const hh = String(d.getHours()).padStart(2,'0');
  const mm = String(d.getMinutes()).padStart(2,'0');
  return `${hh}:${mm}`;
}

function escapeHtml(str){
  return String(str).replace(/[&<>"'`]/g, s => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'
  })[s]);
}

function scrollToBottom(){
  requestAnimationFrame(()=>{
    messagesEl.scrollTop = messagesEl.scrollHeight;
  });
}

sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keydown', (e)=> {
  if(e.key === 'Enter') sendMessage();
});

function sendMessage(){
  const text = messageInput.value.trim();
  if(!text) return;
  if(!activeContact){
    alert('Select a contact first');
    return;
  }
  const msg = { from:'me', text, time: timeNowSec() };
  state.messages[activeContact] = state.messages[activeContact] || [];
  state.messages[activeContact].push(msg);
  appendMessage(msg);
  messageInput.value = '';
  scrollToBottom();

  // simulate typing + reply
  simulateReply(activeContact, text);
}

function simulateReply(contactId, userText){
  // add small delay like typing...
  setTimeout(()=>{
    const reply = { from:'them', text: generateReply(userText), time: timeNowSec() };
    state.messages[contactId].push(reply);
    // if still viewing same contact, append
    if(activeContact === contactId){
      appendMessage(reply);
      scrollToBottom();
    }
  }, 900 + Math.random()*900);
}

function generateReply(userText){
  const lower = userText.toLowerCase();
  if(lower.includes('placement') || lower.includes('drive')) return 'Yes — check the noticeboard for details.';
  if(lower.includes('hello') || lower.includes('hi')) return 'Hi! How can I help?';
  if(lower.includes('notes') || lower.includes('share')) return 'I will upload the notes by evening.';
  const replies = [
    'Sounds good 👍',
    'Okay, noted.',
    'Great! See you there.',
    'Cool — thanks for telling.',
    'I will check and update you.'
  ];
  return replies[Math.floor(Math.random()*replies.length)];
}

// search contacts
contactSearch.addEventListener('input', (e)=>{
  renderContacts(e.target.value);
});

// theme toggle
themeToggle.addEventListener('click', ()=>{
  document.body.classList.toggle('dark');
  localStorage.setItem('cv_theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

// attach dummy
document.getElementById('attach').addEventListener('click', ()=>{
  alert('Attach is a dummy in this demo. Try typing a message instead.');
});

// initial render
renderContacts();