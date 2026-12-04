
// CS 111 Project 4 - Student Assignment Tracker
// Store assignments as objects inside an array

const STORAGE_KEY = "cs111-assignment-tracker-v1";

let assignments = loadAssignments();
let activeFilter = "all";

// Get HTML elements
const form = document.getElementById("assignment-form");
const assignmentList = document.getElementById("assignment-list");
const emptyMessage = document.getElementById("empty-message");
const formMessage = document.getElementById("form-message");

// Function with a return value
// Load saved assignments from localStorage
function loadAssignments() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.warn("Could not read saved assignments:", error);
    return [];
  }
}

// Save assignments so they stay after refreshing
function saveAssignments() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
  } catch (error) {
    formMessage.textContent =
      "Assignments could not be saved in this browser.";
  }
}

// Function with a return value
// Filter assignments based on the selected tab
function getFilteredAssignments() {
  if (activeFilter === "completed") {
    return assignments.filter(assignment => assignment.completed);
  }

  if (activeFilter === "upcoming") {
    return assignments.filter(assignment => !assignment.completed);
  }

  return assignments;
}

// Format the due date
function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);

  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

// Check if an assignment is overdue
function isOverdue(assignment) {
  const today = new Date();

  const localToday =
    `${today.getFullYear()}-` +
    `${String(today.getMonth() + 1).padStart(2, "0")}-` +
    `${String(today.getDate()).padStart(2, "0")}`;

  return !assignment.completed && assignment.dueDate < localToday;
}

// Function without a return value
// Display assignments on the webpage
function displayAssignments() {
  // Clear the existing assignment list
  assignmentList.replaceChildren();

  // Get assignments and sort by due date
  const visible = [...getFilteredAssignments()].sort(
    (a, b) => a.dueDate.localeCompare(b.dueDate)
  );

  // Show or hide the empty message
  emptyMessage.hidden = visible.length > 0;

  if (visible.length === 0) {
    if (activeFilter === "completed") {
      emptyMessage.textContent =
        "No completed assignments yet.";
    } else if (activeFilter === "upcoming") {
      emptyMessage.textContent =
        "You're all caught up! No assignments to do.";
    } else {
      emptyMessage.textContent =
        "No assignments yet! Add one above to get started. ✨";
    }
  }

  // Loop through assignments and create HTML elements
  visible.forEach(assignment => {
    const item = document.createElement("li");

    item.className = "assignment-card" +
      (assignment.completed ? " is-complete" : "");

    // Create checkbox
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "complete-checkbox";
    checkbox.checked = assignment.completed;

    checkbox.setAttribute(
      "aria-label",
      `Mark ${assignment.name} completed`
    );

    checkbox.addEventListener("change", () => {
      toggleComplete(assignment.id);
    });

    // Create assignment details
    const details = document.createElement("div");
    details.className = "assignment-details";

    const name = document.createElement("div");
    name.className = "assignment-name";
    name.textContent = assignment.name;

    const meta = document.createElement("div");

    meta.className = "assignment-meta" +
      (isOverdue(assignment) ? " overdue" : "");

    meta.textContent =
      `${assignment.className} · ${formatDate(assignment.dueDate)}` +
      (isOverdue(assignment) ? " · Overdue" : "");

    details.append(name, meta);

    // Create delete button
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "✕";

    deleteButton.setAttribute(
      "aria-label",
      `Delete ${assignment.name}`
    );

    deleteButton.addEventListener("click", () => {
      deleteAssignment(assignment.id);
    });

    // Add elements to the webpage
    item.append(checkbox, details, deleteButton);
    assignmentList.appendChild(item);
  });

  // Update statistics
  document.getElementById("total-count").textContent =
    assignments.length;

  document.getElementById("upcoming-count").textContent =
    assignments.filter(a => !a.completed).length;

  document.getElementById("completed-count").textContent =
    assignments.filter(a => a.completed).length;
}

// Add a new assignment
function addAssignment(event) {
  event.preventDefault();

  // Get user input
  const name = document.getElementById("assignment-name").value.trim();
  const className = document.getElementById("assignment-class").value;
  const dueDate = document.getElementById("assignment-date").value;

  // Check that all fields are filled out
  if (!name || !className || !dueDate) {
    formMessage.textContent = "Please complete all three fields.";
    return;
  }

  // Create assignment object
  const newAssignment = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    name: name,
    className: className,
    dueDate: dueDate,
    completed: false
  };

  // Add assignment to the array
  assignments.push(newAssignment);

  // Save and update the page
  saveAssignments();
  displayAssignments();

  // Reset the form
  form.reset();

  formMessage.textContent = "Assignment added! ♡";

  document.getElementById("assignment-name").focus();
}

// Mark an assignment as completed
function toggleComplete(id) {
  const assignment = assignments.find(item => item.id === id);

  if (assignment) {
    assignment.completed = !assignment.completed;

    saveAssignments();
    displayAssignments();
  }
}

// Delete an assignment
function deleteAssignment(id) {
  assignments = assignments.filter(item => item.id !== id);

  saveAssignments();
  displayAssignments();
}

// Event listener for the Add Assignment button
form.addEventListener("submit", addAssignment);

// Event listeners for filter buttons
document.querySelectorAll(".filter-button").forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;

    document.querySelectorAll(".filter-button").forEach(other => {
      const selected = other === button;

      other.classList.toggle("active", selected);

      other.setAttribute("aria-pressed", String(selected));
    });

    displayAssignments();
  });
});

// Display assignments when the website loads
displayAssignments();
