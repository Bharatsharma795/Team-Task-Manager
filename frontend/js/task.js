document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#taskForm");
  const refreshBtn = document.querySelector("#refreshTasks");
  const filter = document.querySelector("#statusFilter");
  const adminPanel = document.querySelector("#adminTaskPanel");

  if (!isAdmin()) {
    adminPanel.classList.add("hidden");
  }

  if (form) {
    form.addEventListener("submit", handleCreateTask);
  }

  refreshBtn.addEventListener("click", loadTasks);
  filter.addEventListener("change", loadTasks);
  loadProjectOptions();
  loadUserOptions();
  loadTasks();
});

async function loadProjectOptions() {
  const select = document.querySelector("#projectId");

  try {
    const projects = await apiRequest("/projects");
    select.innerHTML = projects.map((project) => `
      <option value="${project.id}">${project.name}</option>
    `).join("");
  } catch (error) {
    select.innerHTML = `<option value="">${error.message}</option>`;
  }
}

async function loadUserOptions() {
  const select = document.querySelector("#assignedToId");

  try {
    const users = await apiRequest("/users");
    select.innerHTML = users.map((user) => `
      <option value="${user.id}">${user.name} (${user.role})</option>
    `).join("");
  } catch (error) {
    select.innerHTML = `<option value="">${error.message}</option>`;
  }
}

async function loadTasks() {
  const target = document.querySelector("#tasksList");
  const status = document.querySelector("#statusFilter").value;

  try {
    target.textContent = "Loading tasks...";
    let tasks = await apiRequest("/tasks");

    if (status) {
      tasks = tasks.filter((task) => task.status === status);
    }

    if (!tasks.length) {
      target.textContent = "No tasks found.";
      return;
    }

    target.innerHTML = tasks.map(renderTaskCard).join("");

    document.querySelectorAll("[data-status-task]").forEach((select) => {
      select.addEventListener("change", handleStatusChange);
    });
  } catch (error) {
    target.textContent = error.message;
  }
}

function renderTaskCard(task) {
  const overdue = isOverdue(task);
  const projectName = task.project ? task.project.name : `Project #${task.projectId || "N/A"}`;
  const assignee = task.assignedTo ? task.assignedTo.name || task.assignedTo.email : `User #${task.assignedToId || "N/A"}`;

  return `
    <article class="task-card">
      <div>
        <h3>${task.title}</h3>
        <p class="meta">${task.description || "No description"}</p>
        <p class="meta">${projectName} | Assigned to ${assignee} | Due ${formatDate(task.dueDate)}</p>
        <span class="badge ${String(task.status).toLowerCase()}">${task.status}</span>
        ${overdue ? '<span class="badge overdue">OVERDUE</span>' : ""}
      </div>
      <div class="task-actions">
        <select data-status-task="${task.id}" ${canUpdateTask(task) ? "" : "disabled"}>
          <option value="TODO" ${task.status === "TODO" ? "selected" : ""}>To do</option>
          <option value="IN_PROGRESS" ${task.status === "IN_PROGRESS" ? "selected" : ""}>In progress</option>
          <option value="COMPLETED" ${task.status === "COMPLETED" ? "selected" : ""}>Completed</option>
        </select>
      </div>
    </article>
  `;
}

function canUpdateTask(task) {
  const user = storage.getUser();
  if (!user) return false;
  if (isAdmin()) return true;
  return Number(task.assignedToId || task.assignedTo?.id) === Number(user.id);
}

async function handleCreateTask(event) {
  event.preventDefault();
  const message = document.querySelector("#taskMessage");
  const formData = new FormData(event.target);
  const payload = Object.fromEntries(formData.entries());

  payload.projectId = Number(payload.projectId);
  payload.assignedToId = Number(payload.assignedToId);
  payload.status = "TODO";

  try {
    showMessage(message, "Creating task...");
    await apiRequest("/tasks", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    event.target.reset();
    showMessage(message, "Task created successfully.", true);
    loadTasks();
  } catch (error) {
    showMessage(message, error.message);
  }
}

async function handleStatusChange(event) {
  const taskId = event.target.dataset.statusTask;
  const status = event.target.value;

  try {
    await apiRequest(`/tasks/${taskId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
    loadTasks();
  } catch (error) {
    alert(error.message);
    loadTasks();
  }
}
