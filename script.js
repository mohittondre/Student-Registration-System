/*
Student Registration System JS
- Handles add/edit/delete
- Persists to localStorage
- Validates inputs
- Dynamically toggles vertical scrollbar when needed
*/


// DOM references
const studentForm = document.getElementById('studentForm');
const nameInput = document.getElementById('name');
const idInput = document.getElementById('studentId');
const emailInput = document.getElementById('email');
const contactInput = document.getElementById('contact');
const msg = document.getElementById('msg');
const studentsTableBody = document.querySelector('#studentsTable tbody');
const recordsContainer = document.getElementById('recordsContainer');
const submitBtn = document.getElementById('submitBtn');
const resetBtn = document.getElementById('resetBtn');
const clearAllBtn = document.getElementById('clearAll');


// localStorage key
const STORAGE_KEY = 'studentsList_v1';
let students = []; // array of student objects
let editIndex = -1; // -1 means add mode, otherwise index of editing record


// --- Validation helpers ---
function isValidName(name) {
return /^[A-Za-z ]{2,50}$/.test(name.trim());
}
function isValidNumberOnly(val){
return /^[0-9]+$/.test(val);
}
function isValidEmail(email){
// simple regex for email validation
return /^\S+@\S+\.\S+$/.test(email);
}


// show message briefly
function showMessage(text, duration=2500){
msg.textContent = text;
setTimeout(()=>{ if(msg.textContent===text) msg.textContent = '' }, duration);
}


// --- CRUD and Persistence ---
function loadFromStorage(){
try{
const raw = localStorage.getItem(STORAGE_KEY);
students = raw ? JSON.parse(raw) : [];
}catch(e){ students = []; }
}


function saveToStorage(){
localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}
function renderTable(){
  studentsTableBody.innerHTML = '';
  if(students.length === 0){
    const tr = document.createElement('tr');
    tr.innerHTML = '<td colspan="5" class="small" style="opacity:0.7">No records found. Add students using the form above.</td>';
    studentsTableBody.appendChild(tr);
  } else {
    students.forEach((s, idx) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(s.name)}</td>
        <td>${escapeHtml(s.studentId)}</td>
        <td>${escapeHtml(s.email)}</td>
        <td>${escapeHtml(s.contact)}</td>
        <td>
          <button class="action-btn edit" data-index="${idx}">Edit</button>
          <button class="action-btn delete" data-index="${idx}">Delete</button>
        </td>
      `;
      studentsTableBody.appendChild(tr);
    });
  }

  // add click listeners for dynamic buttons
  studentsTableBody.querySelectorAll('.edit').forEach(btn=>btn.addEventListener('click', onEdit));
  studentsTableBody.querySelectorAll('.delete').forEach(btn=>btn.addEventListener('click', onDelete));

  // adjust scrollbar dynamically
  adjustRecordsScrollbar();
}

// protect against simple XSS when injecting
function escapeHtml(text){
  return String(text)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#039;');
}

function addStudent(student){
  students.push(student);
  saveToStorage();
  renderTable();
  showMessage('Student added ✓');
}

function updateStudent(index, student){
  students[index] = student;
  saveToStorage();
  renderTable();
  showMessage('Student updated ✓');
}

function deleteStudent(index){
  if(!confirm('Delete this record?')) return;
  students.splice(index,1);
  saveToStorage();
  renderTable();
  showMessage('Record deleted');
}

// --- Event handlers for edit and delete buttons ---
function onEdit(e){
  const idx = parseInt(e.target.dataset.index);
  const student = students[idx];
  nameInput.value = student.name;
  idInput.value = student.studentId;
  emailInput.value = student.email;
  contactInput.value = student.contact;
  editIndex = idx;
  submitBtn.textContent = 'Update Student';
}

function onDelete(e){
  const idx = parseInt(e.target.dataset.index);
  deleteStudent(idx);
}

// --- Adjust scrollbar dynamically ---
function adjustRecordsScrollbar(){
  const container = recordsContainer;
  if(container.scrollHeight > container.clientHeight){
    container.style.overflowY = 'scroll';
  } else {
    container.style.overflowY = 'hidden';
  }
}

// --- Event handlers for reset and clear all buttons ---
resetBtn.addEventListener('click', function(){
  studentForm.reset();
  editIndex = -1;
  submitBtn.textContent = 'Add Student';
});

clearAllBtn.addEventListener('click', function(){
  if(confirm('Clear all records? This action cannot be undone.')){
    students = [];
    saveToStorage();
    renderTable();
    showMessage('All records cleared');
  }
});

studentForm.addEventListener('submit', function(e){
  e.preventDefault();

  const name = nameInput.value.trim();
  const studentId = idInput.value.trim();
  const email = emailInput.value.trim();
  const contact = contactInput.value.trim();
    // validate inputs           

;
  if(!isValidName(name)){
    showMessage('Invalid name. Only letters and spaces allowed (2-50 chars).');
    return;
  }         
    if(!isValidNumberOnly(studentId)){          

    showMessage('Invalid Student ID. Only numbers allowed.');
    return;
  }         
    if(!isValidEmail(email)){   
    showMessage('Invalid email format.');
    return;
  }         
    if(!isValidNumberOnly(contact) || contact.length < 7 || contact.length > 15){          
    showMessage('Invalid contact number. Only numbers allowed (7-15 digits).');
    return;
  }        

  const student = { name, studentId, email, contact };     
  if(editIndex === -1){
    addStudent(student);
  } else {
    updateStudent(editIndex, student);
    editIndex = -1;
    submitBtn.textContent = 'Add Student';
  }
  studentForm.reset();
});

// --- Initialize ---
loadFromStorage();
renderTable();
