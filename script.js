
/* =================================
   ISKOLAR TRACK - ACADEMIC TRACKER
================================= */

// DATA STORAGE

let tasks = JSON.parse(localStorage.getItem("iskolarTasks")) || [];

let subjects = JSON.parse(localStorage.getItem("iskolarSubjects")) || [];

function saveData() {
    localStorage.setItem("iskolarTasks", JSON.stringify(tasks));
    localStorage.setItem("iskolarSubjects", JSON.stringify(subjects));
}

// DEFAULT DATA

if (subjects.length === 0) {
    subjects = [
        {
            id: 1,
            code: "BIO 30",
            name: "General Biology",
            instructor: "Prof. Santos"
        },
        {
            id: 2,
            code: "MATH 27",
            name: "Calculus",
            instructor: "Prof. Reyes"
        },
        {
            id: 3,
            code: "ENG 11",
            name: "Communication Skills",
            instructor: "Prof. Cruz"
        }
    ];

    saveData();
}

if (tasks.length === 0) {
    tasks = [
        {
            id: 1,
            name: "Biology Lab Report",
            subject: "BIO 30",
            type: "Assignment",
            date: getDateOffset(2),
            priority: "High",
            completed: false
        },
        {
            id: 2,
            name: "Calculus Problem Set",
            subject: "MATH 27",
            type: "Assignment",
            date: getDateOffset(4),
            priority: "Medium",
            completed: false
        },
        {
            id: 3,
            name: "Communication Essay",
            subject: "ENG 11",
            type: "Project",
            date: getDateOffset(-1),
            priority: "Low",
            completed: true
        }
    ];

    saveData();
}

function getDateOffset(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// NAVIGATION

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
    });

    document.getElementById(pageId).classList.add("active");

    const nav = document.querySelector(
        `.nav-link[data-page="${pageId}"]`
    );

    if (nav) nav.classList.add("active");

    const titles = {
        dashboard: "Dashboard",
        tasks: "My Tasks",
        subjects: "My Subjects",
        calendar: "Academic Calendar"
    };

    document.getElementById("page-title").textContent =
        titles[pageId];

    renderAll();
}

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
        showPage(link.dataset.page);
    });
});

// DATE

document.getElementById("current-date").textContent =
    new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

// MODALS

function openTaskModal() {
    if (subjects.length === 0) {
        alert("Please add a subject first.");
        showPage("subjects");
        return;
    }

    document.getElementById("task-form").reset();
    populateSubjectOptions();
    document.getElementById("task-date").value = getDateOffset(1);
    document.getElementById("task-modal").classList.add("show");
}

function openSubjectModal() {
    document.getElementById("subject-form").reset();
    document.getElementById("subject-modal").classList.add("show");
}

function closeModal(id) {
    document.getElementById(id).classList.remove("show");
}

// SUBJECT OPTIONS

function populateSubjectOptions() {
    const select = document.getElementById("task-subject");

    select.innerHTML = subjects.map(subject => `
        <option value="${escapeHTML(subject.code)}">
            ${escapeHTML(subject.code)} - ${escapeHTML(subject.name)}
        </option>
    `).join("");
}

// ADD TASK

document.getElementById("task-form").addEventListener(
    "submit",
    function(event) {
        event.preventDefault();

        const task = {
            id: Date.now(),
            name: document.getElementById("task-name").value.trim(),
            subject: document.getElementById("task-subject").value,
            type: document.getElementById("task-type").value,
            date: document.getElementById("task-date").value,
            priority: document.getElementById("task-priority").value,
            completed: false
        };

        if (!task.name || !task.date) return;

        tasks.push(task);

        saveData();
        closeModal("task-modal");
        renderAll();
    }
);

// ADD SUBJECT

document.getElementById("subject-form").addEventListener(
    "submit",
    function(event) {
        event.preventDefault();

        const subject = {
            id: Date.now(),
            code: document.getElementById("subject-code").value.trim(),
            name: document.getElementById("subject-name").value.trim(),
            instructor: document.getElementById("subject-instructor").value.trim()
        };

        if (!subject.code || !subject.name) return;

        if (subjects.some(s =>
            s.code.toLowerCase() === subject.code.toLowerCase()
        )) {
            alert("This subject code already exists.");
            return;
        }

        subjects.push(subject);

        saveData();
        closeModal("subject-modal");
        renderAll();
    }
);

// TASK ACTIONS

function toggleTask(id) {
    const task = tasks.find(task => task.id === id);

    if (task) {
        task.completed = !task.completed;
        saveData();
        renderAll();
    }
}

function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    tasks = tasks.filter(task => task.id !== id);

    saveData();
    renderAll();
}

function deleteSubject(id) {
    const subject = subjects.find(s => s.id === id);

    if (!subject) return;

    if (tasks.some(task => task.subject === subject.code)) {
        alert("This subject has existing tasks. Delete or reassign those tasks first.");
        return;
    }

    if (!confirm("Delete this subject?")) return;

    subjects = subjects.filter(s => s.id !== id);

    saveData();
    renderAll();
}

// FORMATTING

function formatDate(date) {
    if (!date) return "No date";

    return new Date(date + "T00:00:00").toLocaleDateString(
        "en-US",
        {
            month: "short",
            day: "numeric",
            year: "numeric"
        }
    );
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// RENDER DASHBOARD

function renderDashboard() {
    const completed = tasks.filter(t => t.completed).length;
    const pending = tasks.length - completed;

    const progress = tasks.length
        ? Math.round((completed / tasks.length) * 100)
        : 0;

    document.getElementById("total-tasks").textContent = tasks.length;
    document.getElementById("completed-tasks").textContent = completed;
    document.getElementById("pending-tasks").textContent = pending;
    document.getElementById("total-subjects").textContent = subjects.length;

    document.getElementById("progress-percent").textContent =
        progress + "%";

    document.getElementById("progress-circle").style.background =
        `conic-gradient(var(--green) ${progress}%, #EDEAE3 ${progress}%)`;

    renderUpcoming();
    renderRecent();
}

// UPCOMING DEADLINES

function renderUpcoming() {
    const upcoming = tasks
        .filter(t => !t.completed && t.date >= getDateOffset(0))
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 4);

    const container = document.getElementById("upcoming-list");

    if (upcoming.length === 0) {
        container.innerHTML =
            '<p class="empty-state">No upcoming deadlines. Enjoy your free time!</p>';
        return;
    }

    container.innerHTML = upcoming.map(task => `
        <div class="upcoming-item">
            <div>
                <strong>${escapeHTML(task.name)}</strong>
                <small>${escapeHTML(task.subject)} · ${formatDate(task.date)}</small>
            </div>
            <span class="priority ${task.priority}">
                ${escapeHTML(task.priority)}
            </span>
        </div>
    `).join("");
}

// RECENT TASKS

function renderRecent() {
    const recent = [...tasks]
        .sort((a, b) => b.id - a.id)
        .slice(0, 5);

    document.getElementById("recent-table").innerHTML =
        recent.length ? recent.map(task => `
            <tr>
                <td><strong>${escapeHTML(task.name)}</strong></td>
                <td>${escapeHTML(task.subject)}</td>
                <td>${formatDate(task.date)}</td>
                <td><span class="priority ${task.priority}">
                    ${escapeHTML(task.priority)}
                </span></td>
                <td><span class="status ${task.completed ? "completed" : "pending"}">
                    ${task.completed ? "Completed" : "Pending"}
                </span></td>
            </tr>
        `).join("") :
        '<tr><td colspan="5">No tasks yet.</td></tr>';
}

// TASK TABLE

function renderTasks() {
    const search = document.getElementById("search-task").value.toLowerCase();
    const status = document.getElementById("filter-status").value;
    const priority = document.getElementById("filter-priority").value;

    const filtered = tasks.filter(task => {
        const matchesSearch =
            task.name.toLowerCase().includes(search) ||
            task.subject.toLowerCase().includes(search);

        const matchesStatus =
            status === "all" ||
            (status === "completed" && task.completed) ||
            (status === "pending" && !task.completed);

        const matchesPriority =
            priority === "all" || task.priority === priority;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    document.getElementById("task-table").innerHTML =
        filtered.length ? filtered.map(task => `
            <tr>
                <td><strong>${escapeHTML(task.name)}</strong><br>
                    <small>${escapeHTML(task.type)}</small>
                </td>
                <td>${escapeHTML(task.subject)}</td>
                <td>${formatDate(task.date)}</td>
                <td><span class="priority ${task.priority}">
                    ${escapeHTML(task.priority)}
                </span></td>
                <td><span class="status ${task.completed ? "completed" : "pending"}">
                    ${task.completed ? "Completed" : "Pending"}
                </span></td>
                <td>
                    <button class="action-btn"
                        onclick="toggleTask(${task.id})">
                        ${task.completed ? "Undo" : "Done"}
                    </button>
                    <button class="action-btn delete-btn"
                        onclick="deleteTask(${task.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("") :
        '<tr><td colspan="6">No matching tasks found.</td></tr>';
}

document.getElementById("search-task").addEventListener(
    "input", renderTasks
);

document.getElementById("filter-status").addEventListener(
    "change", renderTasks
);

document.getElementById("filter-priority").addEventListener(
    "change", renderTasks
);

// SUBJECTS

function renderSubjects() {
    const container = document.getElementById("subjects-grid");

    if (subjects.length === 0) {
        container.innerHTML =
            '<p class="empty-state">No subjects added yet.</p>';
        return;
    }

    container.innerHTML = subjects.map(subject => {
        const count = tasks.filter(
            t => t.subject === subject.code
        ).length;

        return `
            <div class="subject-card">
                <h3>${escapeHTML(subject.code)}</h3>
                <p>${escapeHTML(subject.name)}</p>
                <p>Instructor: ${escapeHTML(subject.instructor || "Not specified")}</p>
                <small>${count} academic task(s)</small>
                <br><br>
                <button class="action-btn delete-btn"
                    onclick="deleteSubject(${subject.id})">
                    Remove Subject
                </button>
            </div>
        `;
    }).join("");
}

// CALENDAR

let calendarDate = new Date();

function renderCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    document.getElementById("calendar-month").textContent =
        calendarDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });

    const container = document.getElementById("calendar-grid");

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    let html = weekdays.map(day => `
        <div class="calendar-day header">${day}</div>
    `).join("");

    for (let i = 0; i < firstDay; i++) {
        html += '<div class="calendar-day"></div>';
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const date =
            `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const dayTasks = tasks.filter(t => t.date === date);

        const isToday = date === getDateOffset(0);

        html += `
            <div class="calendar-day
                ${dayTasks.length ? "has-task" : ""}
                ${isToday ? "today" : ""}">
                ${day}
                ${dayTasks.map(task => `
                    <span class="event">
                        ${task.completed ? "✓" : "•"}
                        ${escapeHTML(task.name)}
                    </span>
                `).join("")}
            </div>
        `;
    }

    container.innerHTML = html;
}

document.getElementById("prev-month").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

document.getElementById("next-month").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});

// RENDER EVERYTHING

function renderAll() {
    renderDashboard();
    renderTasks();
    renderSubjects();
    renderCalendar();
}

// INITIALIZE

renderAll();
