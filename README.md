# task-manager-api


## About the Project

This is a Task Manager API I built using Node.js and Express.js. The main idea behind the project is to make it easier to organize projects and keep track of the tasks related to them.

Users can create projects, add tasks to each project, update their progress, set priorities and due dates, and check how many tasks are completed or still in progress.

The API also includes filtering, searching, and sorting features to make finding specific tasks easier.

## What Can It Do?

- Create, view, update, and delete projects.
- Add tasks to a specific project.
- Update task details and track their progress.
- Set task priorities and due dates.
- Add tags to organize tasks.
- Search and filter tasks based on different fields.
- Sort tasks and view them using pagination.
- Check which tasks are overdue.
- View statistics about projects and tasks.
- Validate input and handle errors.
- Protect delete operations with an API key.

## Technologies Used

- **Node.js** – Runs the application.
- **Express.js** – Handles the API routes and requests.
- **JSON** – Stores project and task data locally.

## Project Structure

```text
task-manager-api/
├── data/
│   └── db.json
├── src/
│   ├── middleware/
│   ├── validators/
│   ├── lib/
│   ├── routes/
│   ├── app.js
│   ├── server.js
│   ├── db.js
│   └── errors.js
├── .env
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

To run the project on your computer, follow these steps.

**1. Clone the repository**

```bash
git clone YOUR_REPOSITORY_URL
```

**2. Open the project folder**

```bash
cd task-manager-api
```

**3. Install the dependencies**

```bash
npm install
```

**4. Create a `.env` file**

Add the following values:

```env
PORT=3000
API_KEY=s3cret
DATA_FILE=data/db.json
```

**5. Start the server**

```bash
npm run dev
```

Once the server starts, you can access it at:

`http://localhost:3000`

To check if everything is working, visit:

`http://localhost:3000/health`

## Available API Routes

### Projects

| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects` | View all projects |
| POST | `/projects` | Create a new project |
| GET | `/projects/:projectId` | View one project |
| PATCH | `/projects/:projectId` | Update a project |
| DELETE | `/projects/:projectId` | Delete a project |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects/:projectId/tasks` | View tasks in a project |
| POST | `/projects/:projectId/tasks` | Add a task to a project |
| GET | `/tasks` | View all tasks |
| GET | `/tasks/:taskId` | View one task |
| PATCH | `/tasks/:taskId` | Update a task |
| DELETE | `/tasks/:taskId` | Delete a task |

### Statistics

| Method | Endpoint | Description |
|---|---|---|
| GET | `/stats` | View project and task statistics |

## A Few Examples

**Creating a project**

Send a POST request to `/projects` with:

```json
{
  "name": "Web Development"
}
```

**Adding a task**

Send a POST request to `/projects/1/tasks` with:

```json
{
  "title": "Learn JavaScript",
  "priority": "high",
  "dueDate": "2026-12-31",
  "tags": ["coding", "learning"]
}
```

**Updating a task**

To change its status, send a PATCH request to `/tasks/1`:

```json
{
  "status": "in_progress"
}
```

## Searching and Filtering

You can find tasks without going through the entire task list. Some examples:

```text
/tasks?status=open
/tasks?priority=high
/tasks?tag=coding
/tasks?q=JavaScript
/tasks?sort=-createdAt
/tasks?page=1&limit=10
```

These options make it easier to find and organize tasks.

## Task Status

Each task has a status that shows its progress:

- `open` – The task hasn't been started.
- `in_progress` – The task is being worked on.
- `done` – The task has been completed.

The API also checks status changes to make sure tasks follow the allowed workflow.

## API Key

An API key is required when deleting projects or tasks.

Add this header to those requests:

```text
x-api-key: s3cret
```

The key is configured in the `.env` file.

## Data Storage

The project uses a JSON file (`data/db.json`) to store projects and tasks. When the server starts, it loads the saved data, and changes are saved back to the file so they are still available after restarting the server.

---

This project was a practical way to work with Express.js, understand how API routes are connected, and learn how to handle requests, validate data, and manage stored information.
