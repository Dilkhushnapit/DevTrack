import { useEffect, useState } from 'react';
import api from './api';

const STATUSES = [
  { key: 'todo', label: 'To Do' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'done', label: 'Done' }
];

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('devtrack_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [newProjectName, setNewProjectName] = useState('');

  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', priority: 'medium' });

  useEffect(() => {
    if (user) fetchProjects();
  }, [user]);

  useEffect(() => {
    if (selectedProject) fetchTasks(selectedProject._id);
  }, [selectedProject]);

  const fetchProjects = async () => {
    const { data } = await api.get('/projects');
    setProjects(data);
    if (data.length > 0 && !selectedProject) setSelectedProject(data[0]);
  };

  const fetchTasks = async (projectId) => {
    const { data } = await api.get(`/tasks/project/${projectId}`);
    setTasks(data);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const { data } = await api.post(endpoint, authForm);
      localStorage.setItem('devtrack_token', data.token);
      localStorage.setItem('devtrack_user', JSON.stringify(data));
      setUser(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('devtrack_token');
    localStorage.removeItem('devtrack_user');
    setUser(null);
    setProjects([]);
    setSelectedProject(null);
    setTasks([]);
  };

  const createProject = async (e) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    const { data } = await api.post('/projects', { name: newProjectName });
    setProjects([data, ...projects]);
    setSelectedProject(data);
    setNewProjectName('');
  };

  const createTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim() || !selectedProject) return;
    const { data } = await api.post('/tasks', {
      ...newTask,
      project: selectedProject._id
    });
    setTasks([data, ...tasks]);
    setNewTask({ title: '', priority: 'medium' });
  };

  const updateTaskStatus = async (taskId, status) => {
    const { data } = await api.patch(`/tasks/${taskId}`, { status });
    setTasks(tasks.map((t) => (t._id === taskId ? data : t)));
  };

  const deleteTask = async (taskId) => {
    await api.delete(`/tasks/${taskId}`);
    setTasks(tasks.filter((t) => t._id !== taskId));
  };

  if (!user) {
    return (
      <div className="container" style={{ maxWidth: 420, marginTop: 80 }}>
        <div className="card">
          <h2 style={{ marginBottom: 16 }}>DevTrack {isRegister ? 'Register' : 'Login'}</h2>
          {error && <p style={{ color: '#f87171', marginBottom: 12 }}>{error}</p>}
          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {isRegister && (
              <input
                placeholder="Full Name"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                required
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              required
            />
            <button type="submit">{isRegister ? 'Create Account' : 'Sign In'}</button>
          </form>
          <button
            className="secondary"
            style={{ marginTop: 12, width: '100%' }}
            onClick={() => setIsRegister(!isRegister)}
          >
            {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1>DevTrack</h1>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span>Hi, {user.name}</span>
          <button className="secondary" onClick={logout}>Logout</button>
        </div>
      </header>

      <div className="card" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <select
          value={selectedProject?._id || ''}
          onChange={(e) => setSelectedProject(projects.find((p) => p._id === e.target.value))}
        >
          {projects.map((p) => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>

        <form onSubmit={createProject} style={{ display: 'flex', gap: 8 }}>
          <input
            placeholder="New project name..."
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
          />
          <button type="submit">+ Project</button>
        </form>
      </div>

      {selectedProject && (
        <>
          <form onSubmit={createTask} style={{ display: 'flex', gap: 8, marginTop: 20 }}>
            <input
              style={{ flex: 1 }}
              placeholder={`Add task to ${selectedProject.name}...`}
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            />
            <select
              value={newTask.priority}
              onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <button type="submit">Add Task</button>
          </form>

          <div className="board">
            {STATUSES.map((col) => (
              <div key={col.key} className="column">
                <h3>{col.label}</h3>
                {tasks
                  .filter((t) => t.status === col.key)
                  .map((task) => (
                    <div key={task._id} className="task-card">
                      <strong>{task.title}</strong>
                      <div style={{ fontSize: 12, color: '#94a3b8', margin: '4px 0 8px' }}>
                        Priority: {task.priority.toUpperCase()}
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {STATUSES.filter((s) => s.key !== task.status).map((s) => (
                          <button
                            key={s.key}
                            className="secondary"
                            style={{ fontSize: 12, padding: '4px 8px' }}
                            onClick={() => updateTaskStatus(task._id, s.key)}
                          >
                            Move to {s.label}
                          </button>
                        ))}
                        <button
                          className="danger"
                          style={{ fontSize: 12, padding: '4px 8px' }}
                          onClick={() => deleteTask(task._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
