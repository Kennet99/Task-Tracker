import { useState, useEffect } from "react";
import { supabase } from "./supabase-client";
import "./App.css";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import TaskCard from "./TaskCard";
import { Tabs, TabsList, TabsTrigger } from "./components/ui/tabs";
// import { Card } from "./components/ui/card";
import type { Tables, TablesInsert, TablesUpdate } from "./database.types";
import { useParams } from "react-router";
import { useSession } from "./hooks/useSessionContext";

type Task = Tables<"Tasks">;
type NewTask = Pick<
  TablesInsert<"Tasks">,
  "title" | "description" | "folder_id"
>;
export type UpdatedTask = Pick<
  TablesUpdate<"Tasks">,
  "title" | "description" | "is_complete"
>;
export type StatusOption = Pick<Tables<"Status">, "id" | "name">;

export type TabOption = "all" | "complete" | "incomplete";

export const TaskManager = () => {
  const { folderId: folderIdParam } = useParams();
  const folderId = Number(folderIdParam);
  // const session = useSession();

  const { session } = useSession();

  // useEffect(() => {
  //   // console.log("FOLDER ID:", folderId);
  //   console.log("SESSION:", session);
  // }, [session]);

  const [newTask, setNewTask] = useState<NewTask>({
    title: "",
    description: "",
    // email: session?.user?.email,
    folder_id: folderId,
  });
  const [tasks, setTasks] = useState<Task[]>([]);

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
    const email = session?.user?.email;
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
        folder_id: folderId,
      })
      .select("id, title, description, email, is_complete")
      .single();
    if (error) {
      console.error("Error adding task:", error);
    } else {
      console.log("Task added:", data);
      //   setTasks((prevTasks) => [...prevTasks, data]);
      setNewTask({
        title: "",
        description: "",
        // email: session?.user?.email,
        folder_id: folderId,
      });
      //   fetchTasks();
    }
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

  const fetchTasksByFolderId = async (folderId: number): Promise<Task[]> => {
    const { data, error } = await supabase
      .from("Tasks")
      .select("*")
      .eq("folder_id", folderId)
      .order("created_at", { ascending: true });
    if (error) {
      console.error("Error fetching tasks by folder ID:", error);
      return [];
    }
    return data ?? [];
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

  useEffect(() => {
    const fetchData = async () => {
      // setTasks(await fetchTasks());
      setTasks(await fetchTasksByFolderId(Number(folderId)));
    };
    fetchData();
  }, [folderId]);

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

  // const folderIdType = typeof folderId;

  return (
    <div className="form-container">
      <h1>Task Tracker</h1>
      <pre>{JSON.stringify(folderId, null, 2)}</pre>
      {/* <pre>{folderIdType}</pre> */}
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

        <Button disabled={!newTask?.title} type="submit">
          Add Task
        </Button>
      </form>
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
