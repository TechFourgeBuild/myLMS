# 📚 Library Management System

<div align="center">

![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Jakarta EE](https://img.shields.io/badge/Jakarta_EE-10-4B8BBE?style=for-the-badge&logo=jakarta&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-Aiven_Cloud-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Docker](https://img.shields.io/badge/Docker-Tomcat_11-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Render](https://img.shields.io/badge/Deployed-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)
![Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

**A full-stack Library Management System built to master Jakarta Servlet development  
before transitioning to Spring Boot — deployed live on the cloud.**

[🌐 Live Demo](https://my-lms-ochre.vercel.app/) · [⚙️ Features](#️-features) · [🏗️ Architecture](#️-architecture) · [🚀 Getting Started](#-getting-started) · [📖 What I Learned](#-what-i-learned)

</div>

---

## 🎯 Project Goal

> **Learning-first project** — Built to deeply understand how the web works at the Servlet level *before* using Spring Boot abstractions. Every line of code written manually, every concept understood before typing.

This project simulates a real-world library system — complete with authentication, role-based access, book inventory, borrowing/return workflows, automatic fine calculation, and Cloudinary image uploads — all deployed live on free-tier cloud infrastructure.

---

## 🌐 Live Demo

| Service | URL | Platform |
|---------|-----|----------|
| 🖥️ Frontend | `https://my-lms-ochre.vercel.app` | Vercel |
| ⚙️ Backend API | `https://libraryms-backend-latest.onrender.com` | Render (Docker) |
| 🗄️ Database | Aiven Cloud MySQL | Managed Cloud DB |

> **Note:** Backend hosted on Render free tier — may take ~30s to wake up on first request.

---

## ⚙️ Features

### 👤 Authentication & Authorization
- Session-based login/logout with `HttpSession`
- BCrypt password hashing (strength 10, jBCrypt library)
- Role-based access control: **Admin** vs **Member**
- Admin secret code validation (stored securely in `web.xml`, never exposed to frontend)
- Cross-domain cookie support (`SameSite=None; Secure`)

### 📚 Book Management (Admin)
- Full CRUD — Add, View, Update, Delete books
- Cloudinary integration for book cover image upload & optimization
- ISBN tracking, category filtering, availability management
- Search books by title, author, or category (SQL `LIKE` queries)
- Atomic inventory updates (race-condition-safe SQL)

### 🔄 Borrowing System
- Issue books with auto-calculated due date (14-day lending period)
- Return flow with fine calculation (₹5/day for late returns)
- Real-time availability check before borrowing
- Complete borrowing history per user

### 📊 Dashboards
- **Admin Dashboard:** System stats, all users, all borrowings, fine overview, recent activities
- **Member Dashboard:** My active borrowings, overdue alerts, return history, total fines

### 🔧 Infrastructure
- CORS filter for cross-domain React ↔ Servlet communication
- Preflight (`OPTIONS`) request handling
- Docker containerization (Tomcat 11 + WAR)
- Deployed via Docker Hub → Render pipeline
- Session timeout configured in `web.xml`
- Custom 401/404 error pages

---

## 🏗️ Architecture

### Layered Backend Architecture

```
HTTP Request
     │
     ▼
┌─────────────────────────────────┐
│  CORSFilter + AuthFilter        │  ← Cross-cutting concerns
│  (Jakarta Filter Chain)         │
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│  Servlet Layer                  │  ← HTTP handling (doGet/doPost)
│  RegisterServlet, LoginServlet  │    JSON parsing (Gson)
│  BookServlet, BorrowServlet...  │    Session management
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│  Service Layer                  │  ← Business Logic
│  UserService, BookService       │    Fine calculation
│  BorrowingService               │    Role validation, Due dates
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│  DAO Layer                      │  ← Database Operations
│  UserDAO, BookDAO               │    PreparedStatement (SQL Injection safe)
│  BorrowingDAO                   │    ThreadLocal connection management
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│  DBConnection (ThreadLocal)     │  ← Connection management
│  MySQL on Aiven Cloud (SSL)     │    DriverManager + SSL required
└─────────────────────────────────┘
```

---

## 🗂️ Project Structure

### Backend (Java Servlet)

```
LibraryMS/
├── src/main/
│   ├── java/com/LMS/
│   │   ├── dao/                    # Data Access Objects (JDBC operations)
│   │   │   ├── UserDAO.java
│   │   │   ├── BookDAO.java
│   │   │   └── BorrowingDAO.java
│   │   ├── dto/                    # Data Transfer Objects
│   │   ├── filter/                 # Servlet Filters
│   │   │   ├── AuthFilter.java     # Session authentication guard
│   │   │   └── CORSFilter.java     # Cross-origin headers
│   │   ├── model/                  # POJOs (Domain Models)
│   │   │   ├── User.java
│   │   │   ├── Book.java
│   │   │   └── Borrowing.java
│   │   ├── service/                # Business Logic Layer
│   │   │   ├── UserService.java
│   │   │   ├── BookService.java
│   │   │   └── BorrowingService.java
│   │   ├── servlet/                # HTTP Request Handlers
│   │   │   ├── RegisterServlet.java
│   │   │   ├── LoginServlet.java
│   │   │   ├── LogoutServlet.java
│   │   │   ├── BookServlet.java
│   │   │   ├── BorrowServlet.java
│   │   │   └── DashboardServlet.java
│   │   └── util/                   # Utilities
│   │       ├── DBConnection.java   # ThreadLocal JDBC connection
│   │       └── PasswordUtil.java   # BCrypt hashing
│   ├── resources/
│   └── webapp/
│       └── WEB-INF/
│           └── web.xml             # Filter config, session timeout, error pages
├── Dockerfile                      # Tomcat 11 container
├── pom.xml                         # Maven dependencies (WAR packaging)
└── .gitignore
```

### Frontend (React + Vite)

```
LibraryFrontend/
├── public/
│   ├── favicon.jpg
│   └── icons.svg
├── src/
│   ├── assets/
│   └── pages/
│       ├── LandingPage.jsx         # Home / marketing page
│       ├── Login.jsx               # Session login
│       ├── Register.jsx            # User registration
│       ├── Dashboard.jsx           # Role-based dashboard
│       ├── BookList.jsx            # Browse + search books
│       ├── AddBookAdmin.jsx        # Admin: add book + image upload
│       ├── UpdateBook.jsx          # Admin: edit book details
│       ├── DeleteBook.jsx          # Admin: delete confirmation
│       ├── BorrowBook.jsx          # Member: borrow a book
│       ├── ReturnBook.jsx          # Member: return + fine display
│       └── NotFound.jsx            # 404 page
├── App.jsx                         # Router + route guards
├── main.jsx                        # React entry point
├── index.html
├── vite.config.js
├── vercel.json                     # Vercel SPA routing config
├── .env                            # VITE_API_BASE_URL
└── pnpm-lock.yaml
```

---

## 🛠️ Tech Stack

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Java | 21 | Core language |
| Jakarta Servlet | EE 10 | HTTP request handling |
| Apache Tomcat | 11 | Servlet container |
| MySQL (Aiven) | 8.x | Cloud database with SSL |
| JDBC (DriverManager) | - | Manual DB connection (learning) |
| Gson | 2.x | JSON serialization/deserialization |
| jBCrypt | 0.4 | Password hashing |
| Cloudinary SDK | 1.x | Book cover image storage |
| Maven | 3.x | Build tool (WAR packaging) |
| Docker | - | Containerization |

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 19 | UI framework |
| Vite | Latest | Build tool & dev server |
| Tailwind CSS | 4 | Utility-first styling |
| React Router DOM | 7 | Client-side routing |
| Lucide React | - | Icon library |
| Fetch API | Native | HTTP client (with credentials) |
| pnpm | - | Package manager |

### DevOps & Cloud
| Service | Purpose |
|---------|---------|
| Docker Hub | Container image registry |
| Render | Backend deployment (Docker Web Service) |
| Vercel | Frontend deployment (Static Site) |
| Aiven Cloud | Managed MySQL (Free tier, SSL enforced) |
| Cloudinary | Image CDN & storage (Free tier) |
| GitHub | Version control |

---

## 🚀 Getting Started

### Prerequisites
- Java 21+
- Maven 3.8+
- MySQL 8+ (or Aiven Cloud account)
- Node.js 18+ with pnpm
- Docker (optional, for container deployment)

### Backend Setup

**1. Clone the repository**
```bash
git clone https://github.com/TechFourgeBuild/myLMS.git
cd LibraryMS
```

**2. Configure database**

Create the MySQL schema:
```sql
CREATE DATABASE defaultdb;

CREATE TABLE users (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    email           VARCHAR(150) UNIQUE NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    role            ENUM('admin','member') DEFAULT 'member',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE books (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    title               VARCHAR(255) NOT NULL,
    author              VARCHAR(255) NOT NULL,
    isbn                VARCHAR(20) UNIQUE,
    category            VARCHAR(100),
    cover_image_path    VARCHAR(500),
    total_copies        INT DEFAULT 1,
    available_copies    INT DEFAULT 1,
    added_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE borrowings (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL,
    book_id         INT NOT NULL,
    borrow_date     DATE NOT NULL,
    due_date        DATE NOT NULL,
    return_date     DATE,
    fine_amount     DOUBLE DEFAULT 0.0,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (book_id) REFERENCES books(id)
);
```

**3. Update `DBConnection.java`**
```java
private static final String HOST     = "your-mysql-host";
private static final String PORT     = "3306";
private static final String DATABASE = "defaultdb";
private static final String USER     = "your-user";
private static final String PASSWORD = "your-password";
```

> ⚠️ For production, use environment variables instead of hardcoding credentials!

**4. Update `web.xml` with your admin secret**
```xml
<context-param>
    <param-name>ADMIN_SECRET</param-name>
    <param-value>your_super_secret_code</param-value>
</context-param>
```

**5. Build and deploy to Tomcat**
```bash
mvn clean package
# Deploy target/LibraryMS.war to Tomcat webapps/
```

### Frontend Setup

**1. Navigate to frontend**
```bash
cd LibraryFrontend
```

**2. Install dependencies**
```bash
pnpm install
```

**3. Configure environment**
```bash
# .env
VITE_API_BASE_URL=http://localhost:8080/LibraryMS
```

**4. Start dev server**
```bash
pnpm dev
```

### Docker Deployment

```bash
# Build image
docker build -t your-dockerhub-username/libraryms:latest .

# Run locally
docker run -p 8080:8080 your-dockerhub-username/libraryms:latest

# Push to Docker Hub (for Render deployment)
docker push your-dockerhub-username/libraryms:latest
```

**Dockerfile (Tomcat 11):**
```dockerfile
FROM tomcat:11-jdk21
COPY target/LibraryMS.war /usr/local/tomcat/webapps/ROOT.war
EXPOSE 8080
CMD ["catalina.sh", "run"]
```

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/register` | ❌ | Register new user |
| `POST` | `/login` | ❌ | Login + create session |
| `POST` | `/logout` | ✅ | Destroy session |
| `GET` | `/books` | ✅ | Get all books |
| `GET` | `/books?id={id}` | ✅ | Get book by ID |
| `GET` | `/books?search={q}` | ✅ | Search books |
| `POST` | `/books` | 🔐 Admin | Add new book |
| `PUT` | `/books` | 🔐 Admin | Update book |
| `DELETE` | `/books?id={id}` | 🔐 Admin | Delete book |
| `POST` | `/borrow` | ✅ | Borrow a book |
| `POST` | `/borrow/return` | ✅ | Return a book |
| `GET` | `/dashboard` | ✅ | Dashboard data |

> ✅ Session required | 🔐 Admin role required | ❌ Public

---

## 🔐 Security Implementation

```
Password Storage:    BCrypt (strength=10) → "$2a$10$..." stored in DB
SQL Injection:       PreparedStatement with ? placeholders EVERYWHERE
Admin Access:        Secret code in web.xml → never sent to frontend
Session Security:    HttpSession + SameSite=None; Secure cookies
SSL/TLS:             ssl-mode=REQUIRED for Aiven Cloud connection
CORS:                Whitelist specific frontend origin only
Auth Guard:          AuthFilter intercepts all protected routes
```

---

## 💰 Fine Calculation Logic

```java
// BorrowingService.java
Fine per day   = ₹5.00
Due period     = 14 days from borrow date
Calculation    = days overdue × ₹5

Example:
  Borrowed:  Jan 1  →  Due: Jan 15
  Returned:  Jan 20  →  Overdue by 5 days
  Fine:      5 × ₹5 = ₹25.00
```

---

## 📖 What I Learned

### Core Backend Concepts
| Concept | What I Built |
|---------|-------------|
| Servlet Lifecycle | `init()`, `service()`, `destroy()` in practice |
| JDBC | Manual `PreparedStatement`, `ResultSet`, `ThreadLocal` connections |
| SQL Injection | Understood attack vector, implemented PreparedStatement defense |
| Session Management | `HttpSession`, cross-domain cookies, `SameSite=None; Secure` |
| BCrypt | Understood salt, work factor, why MD5 is broken |
| Layered Architecture | Utility → Model → DAO → Service → Filter → Servlet |
| CORS | Preflight `OPTIONS` handling, `Access-Control-*` headers |
| Race Conditions | Atomic SQL: `available_copies = available_copies - 1 WHERE copies > 0` |
| ThreadLocal | Per-thread DB connections for thread safety without connection pool |
| Filter Chain | `AuthFilter` + `CORSFilter` ordering in `web.xml` |

### DevOps & Deployment
| Concept | What I Did |
|---------|-----------|
| Docker | Created `Dockerfile` for Tomcat, WAR deployment |
| CI/CD Pipeline | GitHub → Docker Hub → Render auto-deploy |
| Cloud DB | Aiven MySQL with SSL-required connection |
| Environment Config | `web.xml` params, `.env` for frontend secrets |
| CORS Debugging | Traced preflight failures, cookie `SameSite` issues |

### Spring Boot Mapping (Future Migration)
| Servlet Concept | Spring Boot Equivalent |
|----------------|----------------------|
| `HttpServlet` | `@RestController` |
| `doGet()` / `doPost()` | `@GetMapping` / `@PostMapping` |
| `web.xml` | `application.properties` |
| `Filter` | `HandlerInterceptor` / `OncePerRequestFilter` |
| `DriverManager` | HikariCP (auto-configured) |
| `PreparedStatement` manually | `JdbcTemplate` / `JpaRepository` |
| `ThreadLocal<Connection>` | Spring-managed transactions |
| `DAO` class | `@Repository` interface |
| `Service` class | `@Service` bean |
| `Gson` manually | `Jackson` (auto-configured) |
| `HttpSession` manually | Spring Security `SecurityContext` |
| `BCrypt` (jBCrypt) | `BCryptPasswordEncoder` bean |

---

## 🧪 Testing Approach

```
Layer-by-layer testing with Postman:

1. DBConnection    → Connected? SSL working?
2. PasswordUtil    → Hash generates? Verify works?
3. UserDAO         → CRUD operations on users table
4. BookDAO         → CRUD + search + atomic increment/decrement
5. BorrowingDAO    → Issue/return + fine calculation
6. Servlets        → Full HTTP request/response cycle
7. Filters         → Auth blocking, CORS headers present?
8. Frontend        → End-to-end user flows
9. Docker          → Container starts, WAR deploys?
10. Cloud          → Render wake-up, Vercel routing, CORS in prod
```

---

## 🔮 Future Improvements / Spring Boot Migration Plan

- [ ] Migrate to **Spring Boot 3** with `@RestController`, `@Service`, `@Repository`
- [ ] Replace manual JDBC with **Spring Data JPA** + Hibernate
- [ ] Replace `DriverManager` with **HikariCP** connection pool
- [ ] Use **Spring Security** for auth + JWT tokens (stateless)
- [ ] Add **Bean Validation** (`@NotNull`, `@Email`, `@Size`)
- [ ] Implement **soft delete** for books (`is_deleted` flag)
- [ ] Add **pagination** to book listing
- [ ] Write **unit tests** with JUnit 5 + Mockito
- [ ] Add **Swagger/OpenAPI** documentation
- [ ] Implement **email notifications** for due date reminders

---

## 🗃️ Database Schema

```
┌──────────────────────────────────────────────────────────────┐
│  users                                                        │
│  ┌─────────┬──────────┬─────────┬─────────────┬───────────┐  │
│  │ id (PK) │  name    │  email  │ password_hash│   role    │  │
│  │  INT AI │ VARCHAR  │ VARCHAR │  VARCHAR(255)│ENUM(admin)│  │
│  └─────────┴──────────┴─────────┴─────────────┴───────────┘  │
└──────────────────────────────────────────────────────────────┘
         │
         │ (user_id FK)
         ▼
┌──────────────────────────────────────────────────────────────┐
│  borrowings                                                   │
│  ┌────┬─────────┬─────────┬────────────┬──────────┬───────┐  │
│  │ id │ user_id │ book_id │ borrow_date│ due_date │ fine  │  │
│  │(PK)│  (FK)   │  (FK)   │    DATE    │   DATE   │DOUBLE │  │
│  └────┴─────────┴─────────┴────────────┴──────────┴───────┘  │
└──────────────────────────────────────────────────────────────┘
                    │
                    │ (book_id FK)
                    ▼
┌──────────────────────────────────────────────────────────────┐
│  books                                                        │
│  ┌─────────┬──────────┬────────┬─────────┬────────────────┐  │
│  │ id (PK) │  title   │ author │ isbn    │available_copies│  │
│  │  INT AI │ VARCHAR  │VARCHAR │VARCHAR  │      INT       │  │
│  └─────────┴──────────┴────────┴─────────┴────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

---

## 👨‍💻 Development Approach

> **"Never copy-paste without understanding."**

- Used **LLMs as a senior developer mentor** — asked *why*, not just *what*
- **Wrote code manually** after understanding every line
- Followed **senior dev build order**: `Utility → Model → DAO → Service → Filter → Servlet → Config`
- **Tested each layer with Postman** before moving forward
- **Deployed incrementally**: Local Tomcat → Docker → Render
- Documented every concept learned as I built

---

---

## 🔐 Security Note

> **Credentials and sensitive configuration are NOT included in this repository.**  
> To run this project locally, you need to:
> 1. Set up your own MySQL database (Aiven Cloud or local)
> 2. Update `DBConnection.java` with your credentials
> 3. Set `ADMIN_SECRET_CODE` in `web.xml`
> 4. Configure Cloudinary API keys in frontend `.env`

---

## 📄 License

This project is built for **learning purposes**. Feel free to explore, fork, and build upon it.

---

<div align="center">

**Built with ❤️ as a learning project | Java Servlet → Spring Boot journey**

⭐ Star this repo if it helped you understand Servlet-based backend development!

</div>
