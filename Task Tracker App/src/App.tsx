import { useState, useEffect } from "react";
import { supabase } from "./supabase-client";
import "./App.css";

import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select";
import TaskCard from "./TaskCard";

type Task = {
  id: number;
  title: string;
  description: string;
  status_id: number | null;
  Status: StatusOption | null;
};

export type StatusOption = {
  id: number;
  name: string;
};

function App() {
  const [newTask, setNewTask] = useState<Task>({
    id: 0,
    title: "",
    description: "",
    status_id: null,
    Status: null,
  });

  const [tasks, setTasks] = useState<Task[]>([]);
  const [statusOptions, setStatusOptions] = useState<StatusOption[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<StatusOption | null>(
    null,
  );

  const handleAddTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { title, description } = newTask || {};
    const { data, error } = await supabase
      .from("Tasks")
      .insert({ title, description, status_id: selectedStatus?.id })
      .single();
    if (error) {
      console.error("Error adding task:", error);
    } else {
      console.log("Task added:", data);
      setNewTask({
        id: 0,
        title: "",
        description: "",
        status_id: null,
        Status: null,
      });
      setSelectedStatus(null);
      fetchTasks();
    }
  };

  const fetchTasks = async () => {
    const { data, error } = await supabase
      // .from("Tasks")
      // .select("*")
      // .order("created_at", { ascending: true });
      .from("Tasks")
      .select("id, title, description, status_id, Status(id, name)")
      .order("created_at", { ascending: true });
    if (error) {
      console.error("Error fetching tasks:", error);
    } else {
      console.log("Tasks fetched:", data);
      setTasks(
        (data || []).map((task) => ({
          ...task,
          Status: Array.isArray(task.Status)
            ? (task.Status[0] ?? null)
            : task.Status,
        })),
      );
    }
  };

  const fetchStatusOptions = async (): Promise<StatusOption[]> => {
    const { data, error } = await supabase
      .from("Status")
      .select("id, name")
      .order("id", { ascending: true });

    if (error) {
      console.error("Error fetching status options:", error);
      return [];
    }

    return data ?? [];
  };

  const selectItems = statusOptions.map((status) => ({
    value: status.id.toString(),
    label: status.name,
  }));

  useEffect(() => {
    fetchTasks();
    fetchStatusOptions().then(setStatusOptions);
  }, []);

  return (
    <>
      <div className="form-container">
        <h1>Task Tracker</h1>
        <form className="form-container" onSubmit={handleAddTask}>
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
          <Select
            items={selectItems}
            value={selectedStatus?.id?.toString() ?? null}
            onValueChange={(id) => {
              setSelectedStatus(
                statusOptions.find((status) => status.id.toString() === id) ??
                  null,
              );
            }}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>

            <SelectContent>
              <SelectGroup>
                {statusOptions.map((status) => (
                  <SelectItem key={status.id} value={status.id.toString()}>
                    {status.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button disabled={!newTask?.title || !selectedStatus} type="submit">
            Add Task
          </Button>
        </form>

        {tasks.map((task) => {
          const { title, description, Status } = task;
          return (
            <TaskCard
              key={task.id}
              title={title}
              description={description}
              status={Status?.name || ""}
            />
          );
        })}
      </div>
    </>
  );
}

export default App;
