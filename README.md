# Team Task Manager

A full-stack Team Task Manager web app built with HTML, CSS, JavaScript, Java, Spring Boot, Spring Security, JWT, JPA, and MySQL.

Users can sign up, log in, create projects, assign tasks, update task status, and track progress from a dashboard. The app supports role-based access for `ADMIN` and `MEMBER` users.

## Features

- User signup and login
- JWT-based authentication
- Role-based access control
- Project creation and listing
- Task creation and assignment
- Task status tracking: `TODO`, `IN_PROGRESS`, `COMPLETED`
- Dashboard summary for total, completed, in-progress, and overdue tasks
- MySQL database with entity relationships
- Railway-ready backend configuration

## Tech Stack

Frontend:

- HTML
- CSS
- JavaScript

Backend:

- Java 17
- Spring Boot
- Spring Web
- Spring Security
- Spring Data JPA
- JWT
- MySQL

## Project Structure

```text
backend/
  src/main/java/com/taskmanager/
    controller/
    dto/
    model/
    repository/
    security/
    service/
  src/main/resources/application.properties
  pom.xml
  Procfile
  system.properties

frontend/
  css/
  js/
  dashboard.html
  index.html
  project.html
  signup.html
  task.html
```

## Roles

`ADMIN`

- Create projects
- Create tasks
- Assign tasks to users
- View all tasks
- View all users
- Update any task status
- Promote or demote users between `ADMIN` and `MEMBER`

`MEMBER`

- View assigned tasks
- Update own assigned task status

Important Admin flow:

- The first registered account can be created as `ADMIN`.
- After the first account, public signup cannot create another Admin directly.
- New users should signup as `MEMBER`.
- An existing Admin can open the Projects page and use the **Team roles** section to promote a Member to Admin.

## Local Setup

### 1. Start MySQL

Create a MySQL database named:

```sql
CREATE DATABASE task_manager;
```

The local database settings are in:

```text
backend/src/main/resources/application.properties
```

Default local config:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/task_manager
spring.datasource.username=root
spring.datasource.password=
```

Update the username/password if your MySQL setup is different.

### 2. Run Backend

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Backend runs on:

```text
http://localhost:8080
```

### 3. Open Frontend

Open this file in your browser:

```text
frontend/index.html
```

When opened locally, the frontend calls:

```text
http://localhost:8080/api
```

## API Endpoints

Authentication:

```text
POST /api/auth/signup
POST /api/auth/login
```

Users:

```text
GET /api/users
PATCH /api/users/{id}/role
```

Projects:

```text
GET  /api/projects
POST /api/projects
GET  /api/projects/{id}
```

Tasks:

```text
GET   /api/tasks
POST  /api/tasks
PATCH /api/tasks/{id}/status
```

## Railway Deployment

### 1. Push Project to GitHub

Commit and push the project to GitHub.

### 2. Create Railway Project

In Railway:

1. Create a new project.
2. Deploy from GitHub.
3. Select the backend project.
4. Add a MySQL database service.
5. Generate a public domain for the backend service.

Railway provides these MySQL environment variables automatically:

```text
MYSQLHOST
MYSQLPORT
MYSQLDATABASE
MYSQLUSER
MYSQLPASSWORD
```

The backend already uses these variables in `application.properties`.

This repository includes a root `Dockerfile` and `railway.json`, so Railway can build from the full repository without changing the root directory manually.

```text
Dockerfile
railway.json
```

Railway should use Dockerfile builder automatically from the root config.

### 3. Add JWT Secret

In Railway backend service variables, add:

```text
JWT_SECRET=your-long-random-secret-key
```

### 4. Start Command

Railway uses the `Procfile`:

```text
web: java -jar target/team-task-manager-0.0.1-SNAPSHOT.jar
```

Java version is set in:

```text
backend/system.properties
```

The frontend files are also copied into the backend static resources, so after deployment the app can open directly from the Railway backend domain.

## Important Notes

- Project creation is allowed only for `ADMIN` users.
- Only the first signup can create an Admin directly.
- Additional Admin users must first signup as Member, then be promoted by an existing Admin from the Projects page.
- If you get `403 Forbidden`, check that the logged-in account has role `ADMIN`.
- If signup says email already exists, use another email or delete that user from MySQL.
- If login fails, make sure you are using the same password used during signup.
- The database is stored in MySQL, not in the frontend or backend files.

## Build Check

To verify backend compilation:

```powershell
cd backend
.\mvnw.cmd -DskipTests package
```
