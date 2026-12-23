import { useState, useEffect } from "react";
import { supabase } from "./supabase-client";
import "./App.css";

import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";

import TaskCard from "./TaskCard";

export type Task = {
  // id: number;
  title: string;
  description: string;
};

function App() {
  const [newTask, setNewTask] = useState<Task>({
    title: "",
    description: "",
  });

  const [tasks, SetTasks] = useState<Task[]>([]);

  const handleAddTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { title, description } = newTask || {};
    const { data, error } = await supabase
      .from("Tasks")
      .insert({ title, description })
      .single();
    if (error) {
      console.error("Error adding task:", error);
    } else {
      console.log("Task added:", data);
      setNewTask({ title: "", description: "" });
      fetchTasks();
    }
  };

  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from("Tasks")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) {
      console.error("Error fetching tasks:", error);
    } else {
      console.log("Tasks fetched:", data);
      SetTasks(data || []);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  return (
    <>
      <h1>Task Tracker</h1>
      <form onSubmit={handleAddTask}>
        <Input
          type="text"
          placeholder="Title"
          value={newTask?.title || ""}
          onChange={(e) =>
            setNewTask((prev) => ({ ...prev, title: e.target.value }))
          }
        />
        <Textarea
          placeholder="Description"
          value={newTask?.description || ""}
          onChange={(e) =>
            setNewTask((prev) => ({ ...prev, description: e.target.value }))
          }
        />
        <Button type="submit">Add Task</Button>
      </form>

      {tasks.map((task, index) => {
        const { title, description } = task;
        return <TaskCard key={index} title={title} description={description} />;
      })}
    </>
  );
}

export default App;
