import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { mistToSui, type Task } from "@sui-dock/shared-types";
import { suiDockClient } from "../lib/suiDockClient";

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        setTasks(await suiDockClient.getTasks());
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <section className="stack">
      <div className="row between">
        <h2>Task List</h2>
        <Link to="/tasks/new" className="button">
          Create Task
        </Link>
      </div>
      {loading ? <p>Loading...</p> : null}
      {!loading && tasks.length === 0 ? <p>No tasks found.</p> : null}
      <div className="grid">
        {tasks.map((task) => (
          <article className="card" key={task.id}>
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <p>Reward: {mistToSui(task.rewardMist)} SUI</p>
            <p>Status: {task.status}</p>
            <Link className="button" to={`/tasks/${task.id}`}>
              View Details
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
