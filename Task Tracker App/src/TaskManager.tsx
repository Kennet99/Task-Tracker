import { useState, useEffect } from "react";
import { supabase } from "./supabase-client";
import type { Session } from "@supabase/supabase-js";
import "./App.css";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import TaskCard from "./TaskCard";
import { Tabs, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Card } from "./components/ui/card";

import type { Tables, TablesInsert, TablesUpdate } from "../database.types";

// type Task = {
//   id: number;
//   title: string;
//   description: string;
//   // status_id: number | null;
//   // Status: StatusOption | null;
//   is_complete: boolean;
//   email: string | undefined;
// };

// Types from database.types
type Task = Tables<"Tasks">;
type NewTask = Pick<TablesInsert<"Tasks">, "title" | "description">;
export type UpdatedTask = Pick<
  TablesUpdate<"Tasks">,
  "title" | "description" | "is_complete"
>;
export type StatusOption = Pick<Tables<"Status">, "id" | "name">;
type Folder = Pick<Tables<"Folders">, "id" | "name">;

export type TabOption = "all" | "complete" | "incomplete";

// export type StatusOption = {
//   id: number;
//   name: string;
// };

// export type UpdatedTask = Partial<{
//   title: string;
//   description: string;
//   is_complete: boolean;
// }>;

export const TaskManager = ({ session }: { session: Session }) => {
  const [folders, setFolders] = useState<Folder[]>([]);

  const [newTask, setNewTask] = useState<NewTask>({
    // id: 0,
    title: "",
    description: "",
    // status_id: null,
    // Status: null,
    // is_complete: false,
  });

  const [tasks, setTasks] = useState<Task[]>([]);
  // const [statusOptions, setStatusOptions] = useState<StatusOption[]>([]);
  // const [selectedStatus, setSelectedStatus] = useState<StatusOption | null>({
  //   id: 1,
  //   name: "To-do",
  // });

  const [tab, setTab] = useState<TabOption>("all");

  const filteredTasks = tasks.filter((task) => {
    switch (tab) {
      case "complete":
        return task.is_complete;
      case "incomplete":
        return !task.is_complete;
      default:
        return true;
    }
  });

  const allTasksLength = tasks.length;
  const completeTasksLength = tasks.filter((task) => task.is_complete).length;
  const incompleteTasksLength = tasks.filter(
    (task) => !task.is_complete,
  ).length;

  const emptyStateMessages: Record<TabOption, string> = {
    all: "There are no tasks.",
    complete: "There are no complete tasks.",
    incomplete: "There are no incomplete tasks.",
  };

  const addTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { title } = newTask || {};
    const email = session.user.email;
    if (!email) {
      console.error(
        "Cannot add task: the signed-in user has no email address.",
      );
      return;
    }

    const { data, error } = await supabase
      .from("Tasks")
      .insert({
        title,
        email,
        description: newTask.description,
      })
      .select("id, title, description, email, is_complete")
      .single();
    if (error) {
      console.error("Error adding task:", error);
    } else {
      console.log("Task added:", data);
      //   setTasks((prevTasks) => [...prevTasks, data]);
      setNewTask({
        // id: 0,
        title: "",
        description: "",
        // is_complete: false,
        // email: session.user.email,
        // status_id: null,
        // created_at: null,
      });
      //   fetchTasks();
    }
  };

  const fetchFolders = async (): Promise<Folder[]> => {
    const { data, error } = await supabase.from("Folders").select("id, name");

    if (error) {
      console.error("Error fetching folders:", error);
      return [];
    }
    console.log("Folders fetched:", data);
    return data ?? [];
  };

  const fetchTasks = async (): Promise<Task[]> => {
    const { data, error } = await supabase
      .from("Tasks")
      .select(
        // "id, title, description, email, status_id, Status(id, name), is_complete",
        "*",
      )
      .order("created_at", { ascending: true });
    if (error) {
      console.error("Error fetching tasks:", error);
      return [];
    }

    console.log("Tasks fetched:", data);
    return (
      data?.map((task) => {
        const { id, title, description, email, is_complete } = task || {};
        return {
          id,
          title,
          description,
          is_complete,
          email,
          status_id: task.status_id ?? null,
          created_at: task.created_at ?? null,
          folder_id: task.folder_id ?? null,
        };
      }) ?? []
    );
  };

  const deleteTask = async (id: number) => {
    const { error } = await supabase.from("Tasks").delete().eq("id", id);
    if (error) {
      console.error("Error deleting task:", error);
    } else {
      setTasks(await fetchTasks());
    }
  };

  const updateTask = async (id: number, updatedTask: UpdatedTask) => {
    const { error } = await supabase
      .from("Tasks")
      .update(updatedTask)
      .eq("id", id);
    if (error) {
      console.error("Error updating task:", error);
    } else {
      setTasks(await fetchTasks());
      console.log("Task updated successfully", updatedTask);
      // setUpdatedTitle(updatedTask.title ?? "");
      // setUpdatedDescription(updatedTask.description ?? "");
    }
  };

  // No longer fetching status options
  // const fetchStatusOptions = async (): Promise<StatusOption[]> => {
  //   const { data, error } = await supabase
  //     .from("Status")
  //     .select("id, name")
  //     .order("id", { ascending: true });

  //   if (error) {
  //     console.error("Error fetching status options:", error);
  //     return [];
  //   }

  //   return data ?? [];
  // };

  // const selectItems = statusOptions.map((status) => ({
  //   value: status.id.toString(),
  //   label: status.name,
  // }));

  // useEffect(() => {
  //   let cancelled = false;

  //   Promise.all([fetchTasks(), fetchFolders()]).then(
  //     ([fetchedTasks, fetchedFolders]) => {
  //       if (!cancelled) {
  //         setTasks(fetchedTasks);
  //         setFolders(fetchedFolders);
  //       }
  //     },
  //   );

  //   return () => {
  //     cancelled = true;
  //   };
  // }, []);

  useEffect(() => {
    const fetchData = async () => {
      setFolders(await fetchFolders());
      setTasks(await fetchTasks());
    };
    fetchData();
  }, []);

  useEffect(() => {
    const channel = supabase.channel("Tasks-channel");
    channel
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "Tasks" },
        (payload) => {
          switch (payload.eventType) {
            case "INSERT": {
              const newTask = payload.new as Task;
              setTasks((prevTasks) => [...prevTasks, newTask]);
              break;
            }
            case "UPDATE": {
              const updatedTask = payload.new as Task;
              setTasks((prevTasks) =>
                prevTasks.map((task) =>
                  task.id === updatedTask.id ? updatedTask : task,
                ),
              );
              break;
            }
            case "DELETE": {
              const deletedTask = payload.old as Task;
              setTasks((prevTasks) =>
                prevTasks.filter((task) => task.id !== deletedTask.id),
              );
              break;
            }
          }
        },
      )
      .subscribe((status) => {
        console.log("Subscribed to Tasks channel with status:", status);
      });
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="form-container">
      <h1>Task Tracker</h1>
      <form className="form-container" onSubmit={addTask}>
        <Input
          type="text"
          placeholder="Title"
          value={newTask?.title || ""}
          onChange={(e) =>
            setNewTask((prev) => ({ ...prev, title: e.target.value }))
          }
        />
        <Textarea
          className="max-h-40"
          placeholder="Description"
          value={newTask?.description || ""}
          onChange={(e) =>
            setNewTask((prev) => ({ ...prev, description: e.target.value }))
          }
        />
        {/* <Select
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
          </Select> */}
        <Button disabled={!newTask?.title} type="submit">
          Add Task
        </Button>
      </form>

      {folders.map((folder) => {
        const { id, name } = folder;
        return (
          // <div key={id}>
          //   <h2>{name}</h2>
          // </div>
          <Card key={id}>
            <h2>{name}</h2>
            <Button onClick={() => console.log("Folder clicked:", folder)}>
              Open
            </Button>
          </Card>
        );
      })}

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="all">All ({allTasksLength})</TabsTrigger>
          <TabsTrigger value="complete">
            Complete ({completeTasksLength})
          </TabsTrigger>
          <TabsTrigger value="incomplete">
            Incomplete ({incompleteTasksLength})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {filteredTasks.length === 0 ? (
        <h3>{emptyStateMessages[tab]}</h3>
      ) : (
        filteredTasks.map((task) => {
          const { id, title, description, is_complete } = task;
          return (
            <TaskCard
              key={id}
              title={title}
              description={description}
              isComplete={is_complete}
              onDelete={() => deleteTask(id)}
              onUpdateTask={(updatedTask) => updateTask(id, updatedTask)}
            />
          );
        })
      )}
    </div>
  );
};
