import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "https://mini-kanban-task-manager-be.onrender.com/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(API_URL);

      if (!res.ok) {
        throw new Error("Failed to fetch tasks");
      }

      const data = await res.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async () => {
    if (!title.trim()) {
      setError("Task title cannot be empty");
      return;
    }

    setError("");

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to add task");
      }

      const newTask = await res.json();
      setTasks((prev) => [...prev, newTask]);
      setTitle("");
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleTask = async (task) => {
    setError("");

    try {
      const newStatus = task.status === "todo" ? "done" : "todo";

      const res = await fetch(`${API_URL}/${task.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        throw new Error("Failed to update task");
      }

      const updatedTask = await res.json();

      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? updatedTask : t))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteTask = async (id) => {
    setError("");

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete task");
      }

      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const todoTasks = tasks.filter((t) => t.status === "todo");
  const doneTasks = tasks.filter((t) => t.status === "done");

  return (
    <div className="container">
      <h1>Mini Kanban Board</h1>

      {/* Add Task */}
      <div className="add-task">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter task..."
        />
        {error && <p className="error">{error}</p>}
        <button onClick={addTask}>Add Task</button>
      </div>

      {loading && <p>Loading...</p>}

      <div className="board">

        {/* TO DO */}
        <div className="column">
          <h2>To Do</h2>
          {todoTasks.map((task) => (
            <div key={task.id} className="card">
              <p><strong>{task.title}</strong></p>
              <p>ID: {task.id}</p>
              <p>Status: {task.status}</p>

              <div className="actions">
                <button onClick={() => toggleTask(task)}>Done</button>
                <button className="delete" onClick={() => deleteTask(task.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* DONE */}
        <div className="column">
          <h2>Done</h2>
          {doneTasks.map((task) => (
            <div key={task.id} className="card done">
              <p><strong>{task.title}</strong></p>
              <p>ID: {task.id}</p>
              <p>Status: {task.status}</p>

              <div className="actions">
                <button onClick={() => toggleTask(task)}>To Do</button>
                <button className="delete" onClick={() => deleteTask(task.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

export default App;