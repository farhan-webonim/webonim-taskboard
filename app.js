const STORAGE_KEY = "webonim-taskboard-v1";
const THEME_KEY = "webonim-taskboard-theme";

const form = document.querySelector("#taskForm");
const titleInput = document.querySelector("#taskTitle");
const categoryInput = document.querySelector("#taskCategory");
const priorityInput = document.querySelector("#taskPriority");
const dateInput = document.querySelector("#taskDate");
const list = document.querySelector("#taskList");
const template = document.querySelector("#taskTemplate");
const emptyState = document.querySelector("#emptyState");
const searchInput = document.querySelector("#searchInput");
const filterButtons = document.querySelectorAll(".filter");
const themeToggle = document.querySelector("#themeToggle");

const priorityLabels = {
  high: "اولویت مهم",
  normal: "اولویت معمولی",
  low: "اولویت کم",
};

const seedTasks = [
  {
    id: crypto.randomUUID(),
    title: "ساخت حساب GitHub و وصل کردن دستیار",
    category: "پروژه",
    priority: "high",
    date: "",
    done: false,
    createdAt: Date.now() - 3000,
  },
  {
    id: crypto.randomUUID(),
    title: "انتشار اولین نسخه‌ی وبونیم",
    category: "پروژه",
    priority: "normal",
    date: "",
    done: false,
    createdAt: Date.now() - 2000,
  },
  {
    id: crypto.randomUUID(),
    title: "یاد گرفتن دستورهای پایه‌ی Git",
    category: "یادگیری",
    priority: "normal",
    date: "",
    done: true,
    createdAt: Date.now() - 1000,
  },
];

let tasks = loadTasks();
let activeFilter = "all";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : seedTasks;
  } catch {
    return seedTasks;
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function toFaNumber(value) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

function formatDate(value) {
  if (!value) return "بدون تاریخ";
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("fa-IR", {
    weekday: "short",
    day: "numeric",
    month: "long",
  }).format(date);
}

function visibleTasks() {
  const query = searchInput.value.trim().toLocaleLowerCase("fa");
  return tasks
    .filter((task) => {
      if (activeFilter === "open") return !task.done;
      if (activeFilter === "done") return task.done;
      if (activeFilter === "high") return task.priority === "high" && !task.done;
      return true;
    })
    .filter((task) => !query || `${task.title} ${task.category}`.toLocaleLowerCase("fa").includes(query))
    .sort((a, b) => Number(a.done) - Number(b.done) || b.createdAt - a.createdAt);
}

function renderStats() {
  const total = tasks.length;
  const done = tasks.filter((task) => task.done).length;
  const progress = total ? Math.round((done / total) * 100) : 0;

  document.querySelector("#totalCount").textContent = toFaNumber(total);
  document.querySelector("#openCount").textContent = toFaNumber(total - done);
  document.querySelector("#doneCount").textContent = toFaNumber(done);
  document.querySelector("#progressText").textContent = `${toFaNumber(progress)}٪`;
  document.querySelector("#progressBar").style.width = `${progress}%`;
}

function render() {
  const items = visibleTasks();
  list.replaceChildren();

  for (const task of items) {
    const node = template.content.firstElementChild.cloneNode(true);
    node.classList.toggle("done", task.done);
    node.querySelector(".task-title").textContent = task.title;
    node.querySelector(".category").textContent = task.category;

    const priority = node.querySelector(".priority");
    priority.textContent = priorityLabels[task.priority] || priorityLabels.normal;
    priority.classList.add(task.priority);

    node.querySelector(".date").textContent = formatDate(task.date);

    const checkbox = node.querySelector(".task-check");
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      render();
    });

    node.querySelector(".delete").addEventListener("click", () => {
      tasks = tasks.filter((item) => item.id !== task.id);
      saveTasks();
      render();
    });

    list.append(node);
  }

  emptyState.hidden = items.length > 0;
  renderStats();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;

  tasks.unshift({
    id: crypto.randomUUID(),
    title,
    category: categoryInput.value,
    priority: priorityInput.value,
    date: dateInput.value,
    done: false,
    createdAt: Date.now(),
  });

  form.reset();
  priorityInput.value = "normal";
  saveTasks();
  render();
  titleInput.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    render();
  });
});

searchInput.addEventListener("input", render);

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  themeToggle.textContent = theme === "dark" ? "☀" : "☾";
  localStorage.setItem(THEME_KEY, theme);
}

themeToggle.addEventListener("click", () => {
  applyTheme(document.body.classList.contains("dark") ? "light" : "dark");
});

applyTheme(localStorage.getItem(THEME_KEY) || "light");
render();
