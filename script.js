// ================================
// DOM ELEMENTS
// ================================
const taskInput = document.getElementById("taskInput");        // Input field for new task
const taskList = document.getElementById("taskList");          // UL for active tasks
const completedList = document.getElementById("completedList");// UL for completed tasks
const addBtn = document.getElementById("addBtn");              // Button to add task
const selectedDateEl = document.getElementById("selectedDate");// Span to show selected date
const calendarGrid = document.getElementById("calendarGrid");  // Div grid for calendar days
const monthYear = document.getElementById("monthYear");        // Span to show month/year
const prevMonthBtn = document.getElementById("prevMonth");     // Button for previous month
const nextMonthBtn = document.getElementById("nextMonth");     // Button for next month

const noteArea = document.getElementById("noteArea");          // Textarea for notepad
const saveNoteBtn = document.getElementById("saveNote");       // Button to save note
const clearNoteBtn = document.getElementById("clearNote");     // Button to clear note

// ================================
// APP STATE
// ================================
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];   // Array of task objects
let notes = JSON.parse(localStorage.getItem("notes")) || {};   // Object mapping date => note
let selectedDate = new Date().toISOString().split("T")[0];     // Currently selected date (YYYY-MM-DD)
let currentMonth = new Date().getMonth();                      // Current month index (0-11)
let currentYear = new Date().getFullYear();                    // Current year

// ================================
// INITIALIZATION
// ================================
document.addEventListener("DOMContentLoaded", () => {
  selectedDateEl.textContent = selectedDate; // Display selected date
  renderCalendar();                          // Draw calendar for current month
  renderTasks();                             // Display tasks for selected date
  loadNote();                                // Load note for selected date
});

// ================================
// ADD TASK
// ================================
addBtn.addEventListener("click", () => {
  const text = taskInput.value.trim();
  if (!text) return; // Do nothing if input is empty

  // Create a new task object
  tasks.push({
    id: Date.now(),       // Unique ID using timestamp
    title: text,          // Task description
    date: selectedDate,   // Associated date
    completed: false,     // Completion status
    createdAt: new Date().toISOString() // Timestamp of creation
  });

  saveTasks();          // Save tasks to localStorage
  taskInput.value = ""; // Clear input field
  renderTasks();        // Update task list display
  renderCalendar();     // Update calendar dots for tasks
});

// ================================
// SAVE TASKS TO LOCALSTORAGE
// ================================
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ================================
// RENDER TASKS
// ================================
function renderTasks() {
  taskList.innerHTML = "";      // Clear active tasks list
  completedList.innerHTML = ""; // Clear completed tasks list

  // Filter tasks for the currently selected date
  const tasksForDate = tasks.filter(t => t.date === selectedDate);

  tasksForDate.forEach(task => {
    const li = document.createElement("li"); // Create list item
    li.textContent = task.title;

    // Style if completed
    if (task.completed) li.classList.add("completed");

    // Toggle task completion on click
    li.addEventListener("click", () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
      renderCalendar(); // Update calendar dots
    });

    // Delete button
    const delBtn = document.createElement("button");
    delBtn.textContent = "X";
    delBtn.className = "delete-btn";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation(); // Prevent toggling completed when deleting
      tasks = tasks.filter(t => t.id !== task.id);
      saveTasks();
      renderTasks();
      renderCalendar();
    });

    li.appendChild(delBtn);

    // Add to completed or active list
    if (task.completed) {
      completedList.appendChild(li);
    } else {
      taskList.appendChild(li);
    }
  });

  selectedDateEl.textContent = selectedDate; // Update displayed date
  loadNote();                               // Load note for this date
}

// ================================
// CALENDAR FUNCTIONS
// ================================
function renderCalendar() {
  calendarGrid.innerHTML = ""; // Clear calendar grid

  const firstDay = new Date(currentYear, currentMonth, 1).getDay(); // Day index of 1st day
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate(); // Total days

  monthYear.textContent = `${getMonthName(currentMonth)} ${currentYear}`; // Display month/year

  // Add blank divs for days before the first day
  for (let i = 0; i < firstDay; i++) {
    calendarGrid.appendChild(document.createElement("div"));
  }

  // Render all days
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
    const dayDiv = document.createElement("div");
    dayDiv.className = "calendar-day";
    dayDiv.textContent = day;

    // Highlight today
    const todayStr = new Date().toISOString().split("T")[0];
    if (dateStr === todayStr) dayDiv.classList.add("today");

    // Highlight selected date
    if (dateStr === selectedDate) dayDiv.classList.add("selected");

    // Add dot if tasks exist on this date
    if (tasks.some(t => t.date === dateStr)) {
      const dot = document.createElement("span");
      dot.className = "dot";
      dayDiv.appendChild(dot);
    }

    // Click to select date
    dayDiv.addEventListener("click", () => {
      selectedDate = dateStr;
      renderTasks();
      renderCalendar();
    });

    calendarGrid.appendChild(dayDiv);
  }
}

// ================================
// MONTH NAVIGATION
// ================================
prevMonthBtn.addEventListener("click", () => {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  renderCalendar();
});

nextMonthBtn.addEventListener("click", () => {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  renderCalendar();
});

// ================================
// NOTEPAD FUNCTIONS
// ================================

// Load note for the selected date
function loadNote() {
  noteArea.value = notes[selectedDate] || "";
}

// Save note for selected date
saveNoteBtn.addEventListener("click", () => {
  const content = noteArea.value.trim();
  if (content) {
    notes[selectedDate] = content; // Save content
  } else {
    delete notes[selectedDate];    // Remove if empty
  }
  localStorage.setItem("notes", JSON.stringify(notes));
  alert("Note saved!");
});

// Clear note for selected date
clearNoteBtn.addEventListener("click", () => {
  noteArea.value = "";
  delete notes[selectedDate];
  localStorage.setItem("notes", JSON.stringify(notes));
});

// ================================
// HELPER FUNCTIONS
// ================================

// Get month name from index (0-11)
function getMonthName(monthIndex) {
  return [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ][monthIndex];
}
