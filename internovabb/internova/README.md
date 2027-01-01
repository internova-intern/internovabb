# Internova
1. Start MySQL. If your root password is not "root", set the DB_PASSWORD environment variable.
2. In `backend`, run `mvn spring-boot:run` (Java 17+). The database, tables and sample jobs are created automatically.
3. Open `frontend/index.html` with VS Code Live Server (port 5500).

API: GET /api/jobs, POST /api/auth/register, POST /api/auth/login, POST /api/applications?jobId=1, GET /api/applications (the last two need the Authorization token).

Note: this is simple login for a student project. Tokens do not expire and logout only clears the browser.
