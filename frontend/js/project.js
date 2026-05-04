document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#projectForm");
  const refreshBtn = document.querySelector("#refreshProjects");
  const refreshUsersBtn = document.querySelector("#refreshUsers");
  const adminPanel = document.querySelector("#adminProjectPanel");
  const teamPanel = document.querySelector("#adminTeamPanel");

  if (!isAdmin()) {
    adminPanel.classList.add("hidden");
    teamPanel.classList.add("hidden");
  } else {
    teamPanel.classList.remove("hidden");
    loadUsers();
  }

  if (form) {
    form.addEventListener("submit", handleCreateProject);
  }

  refreshBtn.addEventListener("click", loadProjects);
  refreshUsersBtn.addEventListener("click", loadUsers);
  loadProjects();
});

async function loadProjects() {
  const target = document.querySelector("#projectsList");

  try {
    target.textContent = "Loading projects...";
    const projects = await apiRequest("/projects");

    if (!projects.length) {
      target.textContent = "No projects created yet.";
      return;
    }

    target.innerHTML = projects.map((project) => `
      <article class="project-card">
        <h3>${project.name}</h3>
        <p class="meta">${project.description || "No description"}</p>
        <p class="meta">Deadline: ${formatDate(project.deadline)}</p>
        <span class="badge">${project.tasks ? project.tasks.length : 0} tasks</span>
      </article>
    `).join("");
  } catch (error) {
    target.textContent = error.message;
  }
}

async function loadUsers() {
  const target = document.querySelector("#usersList");

  try {
    target.textContent = "Loading users...";
    const users = await apiRequest("/users");

    if (!users.length) {
      target.textContent = "No users found.";
      return;
    }

    target.innerHTML = users.map((user) => `
      <article class="team-row">
        <div>
          <strong>${user.name}</strong>
          <p class="meta">${user.email}</p>
        </div>
        <select data-role-user="${user.id}">
          <option value="MEMBER" ${user.role === "MEMBER" ? "selected" : ""}>Member</option>
          <option value="ADMIN" ${user.role === "ADMIN" ? "selected" : ""}>Admin</option>
        </select>
      </article>
    `).join("");

    document.querySelectorAll("[data-role-user]").forEach((select) => {
      select.addEventListener("change", handleRoleChange);
    });
  } catch (error) {
    target.textContent = error.message;
  }
}

async function handleRoleChange(event) {
  const message = document.querySelector("#userMessage");
  const userId = event.target.dataset.roleUser;
  const role = event.target.value;

  try {
    showMessage(message, "Updating role...");
    await apiRequest(`/users/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role })
    });
    showMessage(message, "Role updated successfully.", true);
    loadUsers();
  } catch (error) {
    showMessage(message, error.message);
    loadUsers();
  }
}

async function handleCreateProject(event) {
  event.preventDefault();
  const message = document.querySelector("#projectMessage");
  const formData = new FormData(event.target);
  const payload = Object.fromEntries(formData.entries());

  try {
    showMessage(message, "Creating project...");
    await apiRequest("/projects", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    event.target.reset();
    showMessage(message, "Project created successfully.", true);
    loadProjects();
  } catch (error) {
    showMessage(message, error.message);
  }
}
