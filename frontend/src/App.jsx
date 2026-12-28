import { useEffect, useState } from "react";
import axios from "axios";

import "./App.css";

const API = "http://localhost:5000/api";

function App() {

    const [token, setToken] = useState(
        localStorage.getItem("token") || ""
    );

    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem("user") || "null")
    );

    const [isRegister, setIsRegister] = useState(false);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [tasks, setTasks] = useState([]);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("Medium");
    const [status, setStatus] = useState("Pending");
    const [dueDate, setDueDate] = useState("");

    const [editingId, setEditingId] = useState(null);

    const [filterStatus, setFilterStatus] = useState("All");
    const [filterPriority, setFilterPriority] = useState("All");
    const [search, setSearch] = useState("");

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

  
    const getConfig = () => ({
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    
    const handleAuth = async (e) => {

        e.preventDefault();

        try {

            setLoading(true);

            const endpoint = isRegister
                ? "/auth/register"
                : "/auth/login";

            const data = isRegister
                ? { name, email, password }
                : { email, password };

            const response = await axios.post(
                API + endpoint,
                data
            );

            if (isRegister) {

                setMessage("Registration successful! Please login.");

                setIsRegister(false);
                setName("");
                setPassword("");

            } else {

                const loggedUser = response.data.user;
                const authToken = response.data.token;

                localStorage.setItem("token", authToken);
                localStorage.setItem(
                    "user",
                    JSON.stringify(loggedUser)
                );

                setToken(authToken);
                setUser(loggedUser);
                setPassword("");

            }

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                "Something went wrong"
            );

        } finally {

            setLoading(false);

        }

    };

   
    const fetchTasks = async () => {

        if (!token) return;

        try {

            const response = await axios.get(
                API + "/tasks",
                getConfig()
            );

            setTasks(response.data);

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                "Unable to fetch tasks"
            );

            if (error.response?.status === 401) {
                logout();
            }

        }

    };

    useEffect(() => {

        fetchTasks();

    }, [token]);


    const handleTaskSubmit = async (e) => {

        e.preventDefault();

        if (!title.trim()) {
            setMessage("Please enter a task title");
            return;
        }

        const taskData = {
            title,
            description,
            priority,
            status,
            dueDate: dueDate || null
        };

        try {

            if (editingId) {

                await axios.put(
                    `${API}/tasks/${editingId}`,
                    taskData,
                    getConfig()
                );

                setMessage("Task updated successfully");

            } else {

                await axios.post(
                    API + "/tasks",
                    taskData,
                    getConfig()
                );

                setMessage("Task added successfully");

            }

            resetForm();
            fetchTasks();

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                "Unable to save task"
            );

        }

    };

    const editTask = (task) => {

        setEditingId(task._id);

        setTitle(task.title);
        setDescription(task.description || "");
        setPriority(task.priority);
        setStatus(task.status);

        setDueDate(
            task.dueDate
                ? task.dueDate.substring(0, 10)
                : ""
        );

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    };

  
    const deleteTask = async (id) => {

        if (!window.confirm("Are you sure you want to delete this task?")) {
            return;
        }

        try {

            await axios.delete(
                `${API}/tasks/${id}`,
                getConfig()
            );

            setMessage("Task deleted successfully");

            fetchTasks();

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                "Unable to delete task"
            );

        }

    };

    
    const resetForm = () => {

        setTitle("");
        setDescription("");
        setPriority("Medium");
        setStatus("Pending");
        setDueDate("");
        setEditingId(null);

    };


    const logout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken("");
        setUser(null);

        setTasks([]);
        setMessage("");

        resetForm();

    };


    const filteredTasks = tasks.filter((task) => {

        const statusMatch =
            filterStatus === "All" ||
            task.status === filterStatus;

        const priorityMatch =
            filterPriority === "All" ||
            task.priority === filterPriority;

        const searchMatch =
            task.title.toLowerCase().includes(
                search.toLowerCase()
            );

        return statusMatch && priorityMatch && searchMatch;

    });


    const completed = tasks.filter(
        task => task.status === "Completed"
    ).length;

    const pending = tasks.filter(
        task => task.status === "Pending"
    ).length;

    const inProgress = tasks.filter(
        task => task.status === "In Progress"
    ).length;

  
    if (!token) {

        return (

            <div className="auth-page">

                <div className="auth-card">

                    <h1>Task Manager</h1>

                    <p>Organize your work. Achieve your goals.</p>

                    <h2>
                        {isRegister ? "Create Account" : "Welcome Back"}
                    </h2>

                    <form onSubmit={handleAuth}>

                        {isRegister && (

                            <input
                                type="text"
                                placeholder="Full Name"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required
                            />

                        )}

                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />

                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                            minLength={6}
                        />

                        <button type="submit" disabled={loading}>
                            {loading
                                ? "Please wait..."
                                : isRegister
                                    ? "Register"
                                    : "Login"}
                        </button>

                    </form>

                    <p>
                        {isRegister
                            ? "Already have an account?"
                            : "Don't have an account?"}

                        <span
                            className="auth-link"
                            onClick={() => {
                                setIsRegister(!isRegister);
                                setMessage("");
                            }}
                        >
                            {isRegister ? " Login" : " Register"}
                        </span>

                    </p>

                    {message && (
                        <p className="message">{message}</p>
                    )}

                </div>

            </div>

        );

    }

  
    return (

        <div className="dashboard">

            <header className="navbar">

                <h2>Task Manager</h2>

                <div>
                    <span>Welcome, {user?.name}</span>

                    <button
                        className="logout-btn"
                        onClick={logout}
                    >
                        Logout
                    </button>
                </div>

            </header>

            <main className="main-content">

                <h1>My Dashboard</h1>

                <p>Manage and track your daily tasks.</p>

                {message && (
                    <p className="message">{message}</p>
                )}

           

                <div className="summary">

                    <div className="summary-card">
                        <h3>{tasks.length}</h3>
                        <p>Total Tasks</p>
                    </div>

                    <div className="summary-card">
                        <h3>{pending}</h3>
                        <p>Pending</p>
                    </div>

                    <div className="summary-card">
                        <h3>{inProgress}</h3>
                        <p>In Progress</p>
                    </div>

                    <div className="summary-card">
                        <h3>{completed}</h3>
                        <p>Completed</p>
                    </div>

                </div>

             

                <section className="task-form">

                    <h2>
                        {editingId ? "Edit Task" : "Add New Task"}
                    </h2>

                    <form onSubmit={handleTaskSubmit}>

                        <input
                            type="text"
                            placeholder="Task Title"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            required
                        />

                        <textarea
                            placeholder="Task Description"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                        />

                        <div className="form-row">

                            <select
                                value={priority}
                                onChange={e => setPriority(e.target.value)}
                            >
                                <option value="Low">Low Priority</option>
                                <option value="Medium">Medium Priority</option>
                                <option value="High">High Priority</option>
                            </select>

                            <select
                                value={status}
                                onChange={e => setStatus(e.target.value)}
                            >
                                <option value="Pending">Pending</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                            </select>

                            <input
                                type="date"
                                value={dueDate}
                                onChange={e => setDueDate(e.target.value)}
                            />

                        </div>

                        <button type="submit">
                            {editingId ? "Update Task" : "Add Task"}
                        </button>

                        {editingId && (

                            <button
                                type="button"
                                className="cancel-btn"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>

                        )}

                    </form>

                </section>

             

                <section className="filters">

                    <h2>My Tasks</h2>

                    <div className="filter-row">

                        <input
                            type="text"
                            placeholder="Search tasks..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />

                        <select
                            value={filterStatus}
                            onChange={e => setFilterStatus(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>

                        <select
                            value={filterPriority}
                            onChange={e => setFilterPriority(e.target.value)}
                        >
                            <option value="All">All Priorities</option>
                            <option value="Low">Low Priority</option>
                            <option value="Medium">Medium Priority</option>
                            <option value="High">High Priority</option>
                        </select>

                    </div>

                </section>


                <section className="task-list">

                    {filteredTasks.length === 0 ? (

                        <p className="empty">
                            No tasks found.
                        </p>

                    ) : (

                        filteredTasks.map(task => (

                            <div className="task-card" key={task._id}>

                                <div className="task-heading">

                                    <h3>{task.title}</h3>

                                    <span className={`status ${task.status.replace(" ", "-").toLowerCase()}`}>
                                        {task.status}
                                    </span>

                                </div>

                                <p>{task.description}</p>

                                <p>
                                    <strong>Priority:</strong> {task.priority}
                                </p>

                                <p>
                                    <strong>Due Date:</strong>{" "}
                                    {task.dueDate
                                        ? new Date(task.dueDate).toLocaleDateString()
                                        : "Not set"}
                                </p>

                                <div className="task-actions">

                                    <button
                                        onClick={() => editTask(task)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="delete-btn"
                                        onClick={() => deleteTask(task._id)}
                                    >
                                        Delete
                                    </button>

                                </div>

                            </div>

                        ))

                    )}

                </section>

            </main>

        </div>

    );

}

export default App;