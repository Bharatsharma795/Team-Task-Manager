document.addEventListener("DOMContentLoaded", loadDashboard);

async function loadDashboard() {
  try {
    const [tasks, projects] = await Promise.all([
      apiRequest("/tasks"),
      apiRequest("/projects")
    ]);

    renderStats(tasks);
    renderRecentTasks(tasks);
    renderProjectSummary(projects);
  } catch (error) {
    document.querySelector("#recentTasks").textContent = error.message;
    document.querySelector("#projectSummary").textContent = "Unable to load projects.";
  }
}

function renderStats(tasks) {
  const total = tasks.length;
  const inProgress = tasks.filter((task) => task.status === "IN_PROGRESS").length;
  const completed = tasks.filter((task) => task.status === "COMPLETED").length;
  const overdue = tasks.filter(isOverdue).length;

  document.querySelector("#totalTasks").textContent = total;
  document.querySelector("#inProgressTasks").textContent = inProgress;
  document.querySelector("#completedTasks").textContent = completed;
  document.querySelector("#overdueTasks").textContent = overdue;
}

function renderRecentTasks(tasks) {
  const target = document.querySelector("#recentTasks");

  if (!tasks.length) {
    target.textContent = "No tasks yet.";
    return;
  }

  target.className = "mini-list";
  target.innerHTML = tasks.slice(0, 6).map((task) => `
    <div class="mini-row">
      <div>
        <strong>${task.title}</strong>
        <span class="meta">Due ${formatDate(task.dueDate)}</span>
      </div>
      <span class="badge ${String(task.status).toLowerCase()}">${task.status}</span>
    </div>
  `).join("");
}

function renderProjectSummary(projects) {
  const target = document.querySelector("#projectSummary");

  if (!projects.length) {
    target.textContent = "No projects yet.";
    return;
  }

  target.className = "mini-list";
  target.innerHTML = projects.slice(0, 5).map((project) => `
    <div class="mini-row">
      <div>
        <strong>${project.name}</strong>
        <span class="meta">Deadline ${formatDate(project.deadline)}</span>
      </div>
      <span class="badge">${project.tasks ? project.tasks.length : 0} tasks</span>
    </div>
  `).join("");
}
