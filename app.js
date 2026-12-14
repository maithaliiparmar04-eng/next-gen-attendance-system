'use strict';

/* NEXT-GEN ATTENDANCE — learning prototype. Credentials and role checks in client-side JS are NOT secure. */
const STORAGE = { session: 'nga_session_v1', marks: 'nga_marks_v1', attendance: 'nga_attendance_v1' };
const ACCOUNTS = {
  'krunal_shah': { password: 'krunalshah', role: 'teacher', subject: 'Maths', name: 'Krunal Shah' },
  'kesha_modi': { password: 'keshamodi', role: 'teacher', subject: 'Science', name: 'Kesha Modi' },
  'meera_20101': { password: '20101', role: 'student', studentId: '20101', name: 'Meera Patel' },
  'maithali_20102': { password: '20102', role: 'student', studentId: '20102', name: 'Maithali Parmar' },
  'mahek_20103': { password: '20103', role: 'student', studentId: '20103', name: 'Mahek Shah' },
  'dhruma_20104': { password: '20104', role: 'student', studentId: '20104', name: 'Dhruma Desai' },
  'priyal_20105': { password: '20105', role: 'student', studentId: '20105', name: 'Priyal Joshi' }
};
const STUDENTS = [
  { id: '20101', roll: '01', name: 'Meera Patel' },
  { id: '20102', roll: '02', name: 'Maithali Parmar' },
  { id: '20103', roll: '03', name: 'Mahek Shah' },
  { id: '20104', roll: '04', name: 'Dhruma Desai' },
  { id: '20105', roll: '05', name: 'Priyal Joshi' }
];
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const readStore = (key, fallback) => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; } };
const writeStore = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const currentUser = () => readStore(STORAGE.session, null);
const isTeacher = user => user && user.role === 'teacher';
const isStudent = user => user && user.role === 'student';
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const pad2 = n => String(n).padStart(2, '0');
const dateKey = (y, m, d) => `${y}-${pad2(m+1)}-${pad2(d)}`;
const monthName = (y, m) => new Date(y, m, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
const esc = value => String(value).replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
function ensureLogin() {
  const page = location.pathname.split('/').pop() || 'login.html';
  const user = currentUser();
  if (page !== 'login.html' && !user) { location.replace('login.html'); return null; }
  if (page === 'login.html' && user) { location.replace('dashboard.html'); return null; }
  return user;
}
function bindLogin() {
  const form = $('#loginForm'); if (!form) return;
  $('#togglePassword').addEventListener('click', () => { const field = $('#password'); const show = field.type === 'password'; field.type = show ? 'text' : 'password'; $('#togglePassword').textContent = show ? 'Hide' : 'Show'; $('#togglePassword').setAttribute('aria-label', show ? 'Hide password' : 'Show password'); });
  form.addEventListener('submit', event => { event.preventDefault(); const username = $('#username').value.trim(); const password = $('#password').value; const account = ACCOUNTS[username];
    if (!account || account.password !== password) { $('#loginError').hidden = false; $('#password').setAttribute('aria-invalid','true'); return; }
    $('#loginError').hidden = true; const user = { username, role: account.role, subject: account.subject || null, studentId: account.studentId || null, name: account.name };
    writeStore(STORAGE.session, user); location.href = 'dashboard.html';
  });
}
function setupShell(user) {
  if (!user) return;
  if ($('#sidebarName')) $('#sidebarName').textContent = user.name;
  if ($('#sidebarRole')) $('#sidebarRole').textContent = isTeacher(user) ? `${user.subject} Teacher` : 'Student account';
  if ($('#sidebarAvatar')) $('#sidebarAvatar').textContent = user.name.split(/\s+/).map(x => x[0]).slice(0,2).join('').toUpperCase();
  if ($('#topbarRole')) $('#topbarRole').textContent = isTeacher(user) ? `${user.subject} Teacher` : 'Student';
  if ($('#backToLogin')) $('#backToLogin').addEventListener('click', () => localStorage.removeItem(STORAGE.session));
}
function marksData() { return readStore(STORAGE.marks, {}); }
function attendanceData() { return readStore(STORAGE.attendance, {}); }
function attendanceFor(attendance, subject, date, studentId) { return attendance?.[subject]?.[date]?.[studentId] || ''; }
function getAttendanceSummary(subject, studentId, attendance = attendanceData()) {
  let present = 0, absent = 0;
  const byDate = attendance[subject] || {};
  Object.values(byDate).forEach(record => { const v = record?.[studentId]; if (v === 'P') present++; else if (v === 'A') absent++; });
  const total = present + absent;
  return { present, absent, total, percentage: total ? Math.round(present / total * 1000) / 10 : null };
}
function setupDashboard(user) {
  if (!$('#welcomeTitle')) return;
  $('#welcomeTitle').textContent = `Welcome back, ${user.name.split(' ')[0]}!`;
  $('#welcomeText').textContent = isTeacher(user) ? `You're signed in as the ${user.subject} teacher. Manage your subject records from here.` : 'Your academic records and attendance overview are ready to explore.';
  const myStat = $('#myAttendanceStat'); const caption = $('#myAttendanceCaption');
  if (isStudent(user)) {
    const maths = getAttendanceSummary('Maths', user.studentId); const science = getAttendanceSummary('Science', user.studentId);
    const nums = [maths.percentage, science.percentage].filter(v => v !== null);
    myStat.textContent = nums.length ? `${(nums.reduce((a,b)=>a+b,0)/nums.length).toFixed(1)}%` : '—';
    caption.textContent = nums.length ? 'Average across recorded subjects' : 'No attendance recorded yet';
  } else {
    myStat.textContent = 'Class view'; caption.textContent = 'Open Attendance to review records';
  }
}
function setupMarks(user) {
  const body = $('#marksBody'); if (!body) return;
  $('#classSize').textContent = STUDENTS.length;
  $('#marksPermissionNote').textContent = isTeacher(user) ? `You can edit ${user.subject} marks only` : 'View-only access · all students';
  $('#marksTableSubtitle').textContent = isTeacher(user) ? `Signed in as ${user.subject} teacher · only your subject is editable` : 'All students · Maths and Science';
  const data = marksData();
  body.innerHTML = STUDENTS.map(student => {
    const record = data[student.id] || {};
    const maths = record.Maths ?? ''; const science = record.Science ?? '';
    const complete = maths !== '' && science !== '' && maths !== null && science !== null;
    const total = complete ? Number(maths) + Number(science) : '';
    const percent = complete ? `${total.toFixed(0)}%` : '—';
    const mathsEditable = isTeacher(user) && user.subject === 'Maths';
    const scienceEditable = isTeacher(user) && user.subject === 'Science';
    const input = (subject, value, editable) => `<input class="mark-input" type="number" min="0" max="50" step="1" inputmode="numeric" aria-label="${subject} marks for ${esc(student.name)}" data-student="${student.id}" data-subject="${subject}" value="${value === '' ? '' : esc(value)}" ${editable ? '' : 'disabled'} placeholder="—">`;
    return `<tr><td class="roll-number">${student.roll}</td><td class="student-name">${esc(student.name)}</td><td>${input('Maths', maths, mathsEditable)}</td><td>${input('Science', science, scienceEditable)}</td><td class="computed-cell" data-total="${student.id}">${complete ? total : '—'}</td><td class="percentage-cell" data-percent="${student.id}">${percent}</td></tr>`;
  }).join('');
  const status = $('#marksSaveStatus');
  if (isStudent(user)) status.textContent = 'View-only account — you cannot edit marks.';
  else status.textContent = `You can edit ${user.subject} marks. Changes save automatically when you leave a mark field.`;
  $$('.mark-input:not(:disabled)', body).forEach(field => {
    field.addEventListener('input', () => { const val = field.value; if (val !== '' && (Number(val) < 0 || Number(val) > 50 || !Number.isInteger(Number(val)))) field.classList.add('invalid'); else field.classList.remove('invalid'); });
    field.addEventListener('blur', () => saveMarkField(field));
    field.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); field.blur(); } });
  });
}
function saveMarkField(field) {
  const studentId = field.dataset.student, subject = field.dataset.subject, raw = field.value.trim();
  if (raw !== '' && (!Number.isInteger(Number(raw)) || Number(raw) < 0 || Number(raw) > 50)) { field.classList.add('invalid'); $('#marksSaveStatus').textContent = 'Enter a whole number from 0 to 50.'; return; }
  field.classList.remove('invalid'); const data = marksData(); if (!data[studentId]) data[studentId] = {};
  data[studentId][subject] = raw === '' ? '' : Number(raw); writeStore(STORAGE.marks, data);
  const row = field.closest('tr'); const maths = row.querySelector('[data-subject="Maths"]').value; const science = row.querySelector('[data-subject="Science"]').value;
  const complete = maths !== '' && science !== '';
  row.querySelector(`[data-total="${studentId}"]`).textContent = complete ? Number(maths) + Number(science) : '—';
  row.querySelector(`[data-percent="${studentId}"]`).textContent = complete ? `${Number(maths) + Number(science)}%` : '—';
  $('#marksSaveStatus').textContent = `Saved ${subject} marks for ${STUDENTS.find(s => s.id === studentId).name}.`;
}
function setupAttendance(user) {
  const gridHead = $('#attendanceGridHead'); if (!gridHead) return;
  let now = new Date(); let viewYear = now.getFullYear(); let viewMonth = now.getMonth();
  let subject = new URLSearchParams(location.search).get('subject') || (isTeacher(user) ? user.subject : 'Maths');
  if (!['Maths','Science'].includes(subject)) subject = 'Maths';
  let draft = {};
  const isEditable = () => isTeacher(user) && user.subject === subject;
  const selectedDate = () => $('#attendanceDate')?.value || '';
  const setSubject = next => { subject = next; draft = {}; history.replaceState(null, '', `attendance.html?subject=${subject}`); renderAttendance(); };
  $$('.subject-button').forEach(btn => btn.addEventListener('click', () => setSubject(btn.dataset.subject)));
  $('#prevMonth').addEventListener('click', () => { viewMonth--; if (viewMonth < 0) { viewMonth = 11; viewYear--; } draft = {}; renderAttendance(); });
  $('#nextMonth').addEventListener('click', () => { viewMonth++; if (viewMonth > 11) { viewMonth = 0; viewYear++; } draft = {}; renderAttendance(); });
  $('#attendanceDate').addEventListener('change', () => { draft = {}; renderRoster(); });
  $('#confirmAttendance').addEventListener('click', confirmAttendance);
  function renderAttendance() {
    $('#mathsSubjectButton').classList.toggle('active', subject === 'Maths'); $('#scienceSubjectButton').classList.toggle('active', subject === 'Science');
    $('#attendanceSubjectTitle').textContent = `${subject} Attendance`;
    $('#attendanceSubtitle').textContent = isEditable() ? `You can mark and correct ${subject} attendance.` : `View-only ${subject} attendance register.`;
    $('#monthLabel').textContent = monthName(viewYear, viewMonth);
    $('#attendanceTeacherPanel').hidden = !isEditable();
    const days = new Date(viewYear, viewMonth + 1, 0).getDate();
    const headCells = Array.from({length:days}, (_,i) => `<th title="${dateKey(viewYear,viewMonth,i+1)}">${i+1}<br><small>${new Date(viewYear,viewMonth,i+1).toLocaleDateString('en-IN',{weekday:'short'}).slice(0,2)}</small></th>`).join('');
    gridHead.innerHTML = `<tr><th>Roll</th><th>Student name</th>${headCells}<th>Classes</th><th>Present</th><th>Attendance</th><th>Status</th></tr>`;
    const attendance = attendanceData();
    $('#attendanceGridBody').innerHTML = STUDENTS.map(student => {
      let present=0, absent=0;
      const cells = Array.from({length:days}, (_,i) => { const date = dateKey(viewYear,viewMonth,i+1); const v = attendanceFor(attendance,subject,date,student.id); if(v==='P')present++; if(v==='A')absent++; return `<td class="day-cell ${v==='P'?'present':v==='A'?'absent':'empty'}" title="${date}: ${v==='P'?'Present':v==='A'?'Absent':'Not recorded'}">${v || '—'}</td>`; }).join('');
      const total = present + absent; const pct = total ? Math.round(present/total*1000)/10 : null; const own = isStudent(user) && user.studentId === student.id;
      return `<tr class="${own?'own-row':''}"><td class="roll-number">${student.roll}</td><td class="student-name">${esc(student.name)}${own?' <span class="you-label">(You)</span>':''}</td>${cells}<td class="summary-cell">${total}</td><td class="summary-cell">${present}</td><td class="summary-cell ${pct!==null&&pct<75?'low-attendance':''}">${pct===null?'—':`${pct}%`}</td><td>${pct===null?'<span class="status-empty">No data</span>':pct<75?'<span class="warning-chip">Below 75%</span>':'<span class="ok-chip">On track</span>'}</td></tr>`;
    }).join('');
    if (isEditable()) {
      const today = todayISO(); const first = dateKey(viewYear,viewMonth,1); const last = dateKey(viewYear,viewMonth,days);
      const dateInput = $('#attendanceDate'); dateInput.min = first; dateInput.max = today < last ? today : last;
      if (!dateInput.value || dateInput.value.slice(0,7) !== `${viewYear}-${pad2(viewMonth+1)}`) {
        let defaultDate = today >= first && today <= last ? today : (last < today ? last : first);
        if (defaultDate > today) defaultDate = today;
        dateInput.value = defaultDate;
      }
      renderRoster();
    }
  }
  function renderRoster() {
    if (!isEditable()) return;
    const date = selectedDate(); const today = todayISO(); const inMonth = date && date.slice(0,7) === `${viewYear}-${pad2(viewMonth+1)}`; const validDate = inMonth && date <= today;
    const existing = attendanceData(); const alreadySaved = !!(existing?.[subject]?.[date]);
    $('#dateStatus').textContent = !date ? 'Choose a class date.' : !inMonth ? 'Choose a date in the displayed month.' : date > today ? 'Future dates cannot be marked.' : alreadySaved ? 'Attendance for this date has been saved. You can correct it and confirm again.' : 'Mark every student as Present or Absent before confirming.';
    $('#rosterBody').innerHTML = STUDENTS.map(student => {
      const saved = attendanceFor(existing,subject,date,student.id); const value = Object.prototype.hasOwnProperty.call(draft,student.id) ? draft[student.id] : saved;
      return `<tr><td class="roll-number">${student.roll}</td><td class="student-name">${esc(student.name)}</td><td><select class="attendance-select" data-student="${student.id}" ${validDate?'':'disabled'} aria-label="Attendance for ${esc(student.name)}"><option value="">Select status</option><option value="P" ${value==='P'?'selected':''}>Present (P)</option><option value="A" ${value==='A'?'selected':''}>Absent (A)</option></select></td></tr>`;
    }).join('');
    $$('.attendance-select', $('#rosterBody')).forEach(select => select.addEventListener('change', () => { draft[select.dataset.student] = select.value; updateConfirmState(); }));
    updateConfirmState();
  }
  function updateConfirmState() {
    const date = selectedDate(); const saved = attendanceData()?.[subject]?.[date] || {};
    const chosen = STUDENTS.map(s => Object.prototype.hasOwnProperty.call(draft,s.id) ? draft[s.id] : (saved[s.id] || ''));
    const complete = chosen.every(v => v === 'P' || v === 'A');
    const changed = STUDENTS.some(s => Object.prototype.hasOwnProperty.call(draft,s.id) && draft[s.id] !== (saved[s.id] || ''));
    const validDate = date && date.slice(0,7) === `${viewYear}-${pad2(viewMonth+1)}` && date <= todayISO();
    $('#confirmAttendance').disabled = !(isEditable() && validDate && complete && (changed || !Object.keys(saved).length));
    const unmarked = chosen.filter(v => v !== 'P' && v !== 'A').length;
    $('#attendanceDraftStatus').textContent = unmarked ? `${unmarked} student${unmarked===1?'':'s'} still unmarked.` : changed ? 'All students marked. Confirm to save changes.' : 'All students marked for this date.';
  }
  function confirmAttendance() {
    const date = selectedDate(); const existing = attendanceData(); const prior = existing?.[subject]?.[date] || {};
    const result = { ...prior };
    STUDENTS.forEach(s => { if (Object.prototype.hasOwnProperty.call(draft,s.id)) result[s.id] = draft[s.id]; });
    if (!STUDENTS.every(s => result[s.id] === 'P' || result[s.id] === 'A')) { $('#attendanceDraftStatus').textContent = 'Please mark every student Present or Absent before confirming.'; return; }
    if (!existing[subject]) existing[subject] = {}; existing[subject][date] = result; writeStore(STORAGE.attendance, existing); draft = {};
    $('#attendanceDraftStatus').textContent = `Attendance confirmed for ${date}.`;
    renderAttendance();
  }
  renderAttendance();
}
const user = ensureLogin();
if (location.pathname.split('/').pop() === 'login.html' || location.pathname.endsWith('/')) bindLogin();
if (user) { setupShell(user); setupDashboard(user); setupMarks(user); setupAttendance(user); }
