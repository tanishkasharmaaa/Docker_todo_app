
# 📝 Todo App Backend

A RESTful Todo Application Backend built with **Node.js**, **Express**, **PostgreSQL**, **JWT Authentication**, and fully containerized using **Docker**.

---

## 🚀 Features

* 🔐 JWT Authentication (Access + Refresh Tokens)
* 👤 User Registration & Login
* 📝 CRUD Operations for Todos
* 🗄 PostgreSQL Database
* 🐳 Dockerized Backend
* 🔄 Environment-based configuration
* 📦 Production-ready container setup

---

## 🛠 Tech Stack

* **Node.js**
* **Express.js**
* **PostgreSQL**
* **pg (node-postgres)**
* **jsonwebtoken**
* **Docker**

---

# 📦 Run Using Docker (Recommended)

## 🔹 1️⃣ Pull Backend Image

```bash
docker pull tanishka19052005/todo_app:1.0
```

---

## 🔹 2️⃣ Create Docker Network

```bash
docker network create todo-app-net
```

---

## 🔹 3️⃣ Run PostgreSQL Container

```bash
docker run -d --name postgresdb --network todo-app-net -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=1234 -e POSTGRES_DB=auth_db -v pgdata:/var/lib/postgresql/data postgres:18-alpine
```

---

## 🔹 4️⃣ Run Backend Container

```bash
docker run -d --name todo_backend --network todo-app-net -p 3000:3000 -e ACCESS_TOKEN_KEY=accesskey -e REFRESH_TOKEN_KEY=refreshkey -e ADMIN_KEY=adminkey -e POSTGRES_USER=postgres -e POSTGRES_DB=auth_db -e POSTGRES_PASSWORD=1234 -e POSTGRES_HOST=postgresdb tanishka19052005/todo_app:1.0
```

---

## ✅ Backend Runs At:

```
http://localhost:3000
```

---

# 📂 Environment Variables

| Variable          | Description              |
| ----------------- | ------------------------ |
| POSTGRES_USER     | Database username        |
| POSTGRES_PASSWORD | Database password        |
| POSTGRES_DB       | Database name            |
| POSTGRES_HOST     | Database container name  |
| ACCESS_TOKEN_KEY  | JWT access token secret  |
| REFRESH_TOKEN_KEY | JWT refresh token secret |
| ADMIN_KEY         | Admin secret key         |

---

# 🧪 API Endpoints (Example)

### 🔐 Auth Routes

| Method | Endpoint  | Description       |
| ------ | --------- | ----------------- |
| POST   | /register | Register new user |
| POST   | /login    | Login user        |

### 📝 Todo Routes

| Method | Endpoint   | Description   |
| ------ | ---------- | ------------- |
| GET    | /todos     | Get all todos |
| POST   | /todos     | Create todo   |
| PUT    | /todos/:id | Update todo   |
| DELETE | /todos/:id | Delete todo   |

---

# 🧠 Important Docker Networking Rule

If backend runs inside Docker:

```
POSTGRES_HOST = postgresdb
```

If backend runs locally (Node.js):

```
POSTGRES_HOST = localhost
```

---

# 🛑 Stop Containers

```bash
docker stop postgresdb todo_backend
docker rm postgresdb todo_backend
```

---

# 📌 Author

**Tanishka Sharma**


