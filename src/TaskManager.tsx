import { useState } from "react";
// import { supabase } from "./supabase-client";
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
import {
  useTasks,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
} from "./hooks/useTasks";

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
  const { session } = useSession();

  const { folderId: folderIdParam } = useParams();
  const folderId = Number(folderIdParam);

  const [newTask, setNewTask] = useState<NewTask>({
    title: "",
    description: "",
    folder_id: folderId,
  });
  // const [tasks, setTasks] = useState<Task[]>([]);

  const [tab, setTab] = useState<TabOption>("all");

  const tasks = useTasks(folderId);
  const addTaskMutation = useCreateTask(
    session?.user.email as string,
    folderId,
  );
  const updateTaskMutation = useUpdateTask(folderId);
  const deleteTaskMutation = useDeleteTask(folderId);

  // Filter the tasks based on the selected tab
  const filteredTasks =
    tasks.data?.filter((task) => {
      switch (tab) {
        case "complete":
          return task.is_complete;
        case "incomplete":
          return !task.is_complete;
        default:
          return true;
      }
    }) ?? [];

  const allTasksLength = tasks.data?.length ?? 0;
  const completeTasksLength =
    tasks.data?.filter((task) => task.is_complete).length ?? 0;
  const incompleteTasksLength =
    tasks.data?.filter((task) => !task.is_complete).length ?? 0;

  const emptyStateMessages: Record<TabOption, string> = {
    all: "There are no tasks.",
    complete: "There are no complete tasks.",
    incomplete: "There are no incomplete tasks.",
  };

  return (
    <div className="form-container">
      <h1>Task Tracker</h1>
      <form
        className="form-container"
        onSubmit={(e) => {
          e.preventDefault();
          addTaskMutation.mutate({
            ...newTask,
            folder_id: Number(folderId),
            email: session?.user.email as string,
          });
          setNewTask({
            title: "",
            description: "",
            folder_id: folderId,
          });
        }}
      >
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
          <TabsTrigger disabled={allTasksLength === 0} value="all">
            All ({allTasksLength})
          </TabsTrigger>
          <TabsTrigger disabled={completeTasksLength === 0} value="complete">
            Complete ({completeTasksLength})
          </TabsTrigger>
          <TabsTrigger
            disabled={incompleteTasksLength === 0}
            value="incomplete"
          >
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
              // onUpdateTask={(updatedTask) =>
              //   updateTaskInFolder(id, updatedTask, folderId)
              // }
              onUpdateTask={(updatedTask) =>
                updateTaskMutation.mutate({ id, updatedTask })
              }
              // onDelete={() => deleteTask(id)}
              onDelete={() => deleteTaskMutation.mutate(id)}
            />
          );
        })
      )}
    </div>
  );
};
