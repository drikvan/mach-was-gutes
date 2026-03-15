import { useState, useEffect } from 'react';
import { api } from '../api/client';
import { Task } from '../types';
import TaskCard from '../components/TaskCard';
import { useAuth } from '../context/AuthContext';

export default function MyTasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMyTasks()
      .then(setTasks)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Wird geladen...</div>;

  const created = tasks.filter((t) => t.creatorId === user?.id);
  const helping = tasks.filter((t) => t.helperId === user?.id);

  return (
    <div className="my-tasks-page">
      <h1>Meine Aufträge</h1>

      <section>
        <h2>Von mir erstellt ({created.length})</h2>
        {created.length === 0 ? (
          <p className="empty-hint">Du hast noch keine Aufträge erstellt.</p>
        ) : (
          <div className="task-grid">
            {created.map((task) => <TaskCard key={task.id} task={task} />)}
          </div>
        )}
      </section>

      <section>
        <h2>Aufträge die ich helfe ({helping.length})</h2>
        {helping.length === 0 ? (
          <p className="empty-hint">Du hilfst noch bei keinem Auftrag.</p>
        ) : (
          <div className="task-grid">
            {helping.map((task) => <TaskCard key={task.id} task={task} />)}
          </div>
        )}
      </section>
    </div>
  );
}
