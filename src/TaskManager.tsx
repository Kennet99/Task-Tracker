import { useState } from "react";
// import { supabase } from "./supabase-client";
import "./App.css";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import Task from "./TaskCard";
import { Tabs, TabsList, TabsTrigger } from "./components/ui/tabs";
// import { Card } from "./components/ui/card";
import type { Tables, TablesInsert, TablesUpdate } from "./database.types";
import { useParams } from "react-router";
// import { useSession } from "./hooks/useSessionContext";
import {
  useTasks,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
} from "./hooks/useTasks";
import { useGetFolders } from "./hooks/useFolders";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  // DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./components/ui/dialog";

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
  // const { session } = useSession();

  const { folderId: folderIdParam } = useParams();
  const folderId = Number(folderIdParam);

  const validFolderId = !isNaN(folderId) && folderId > 0;

  const [newTask, setNewTask] = useState<NewTask>({
    title: "",
    description: "",
    folder_id: folderId,
  });

  const [tab, setTab] = useState<TabOption>("all");

  const folders = useGetFolders();
  const tasks = useTasks(folderId);
  const addTask = useCreateTask(folderId);
  const updateTask = useUpdateTask(folderId);
  const deleteTask = useDeleteTask(folderId);

  const returnHome = () => {
    window.location.href = "/";
  };

  // Get the currently selected folder based on the folder ID from the params
  // const selectedFolder = folders.data?.find((folder) => folder.id === folderId);
  const selectedFolder = validFolderId
    ? folders.data?.find((folder) => folder.id === folderId)
    : undefined;

  if (folderId !== selectedFolder?.id) {
    return (
      <>
        <p className="text-red-500 text-xl font-semibold pt-5 pb-5">
          The folder does not exist or is no longer available
        </p>
        <Button
          onClick={() => {
            returnHome();
          }}
        >
          Go back
        </Button>
      </>
    );
  }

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
    all: "Add a task to get started.",
    complete: "There are no complete tasks.",
    incomplete: "There are no incomplete tasks.",
  };

  return (
    <div className="flex flex-col max-w-[640px] w-full p-4">
      <div
        id="top-wrapper"
        className="flex justify-between items-center mt-5 pb-5"
      >
        <h1 className="text-2xl font-semibold text-start">
          {selectedFolder?.name ?? folderId}
        </h1>
        <Dialog>
          <DialogTrigger>
            <Button>
              <Plus />
              New task
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a task</DialogTitle>
            </DialogHeader>
            <form
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                addTask.mutate({
                  ...newTask,
                  folder_id: Number(folderId),
                  // id: session?.user.id as string,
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
                className="w-full"
                value={newTask?.title || ""}
                onChange={(e) =>
                  setNewTask((prev) => ({ ...prev, title: e.target.value }))
                }
              />
              <Textarea
                className="max-h-40 w-full"
                placeholder="Description"
                value={newTask?.description || ""}
                onChange={(e) =>
                  setNewTask((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
              />
            </form>
            <DialogFooter>
              <DialogClose>
                <Button
                  className="w-full"
                  onClick={() => {
                    addTask.mutate({
                      ...newTask,
                      folder_id: Number(folderId),
                      // id: session?.user.id as string,
                    });
                    setNewTask({
                      title: "",
                      description: "",
                      folder_id: folderId,
                    });
                  }}
                >
                  Create
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <Tabs value={tab} onValueChange={setTab} className="mb-5">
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
      {!validFolderId && <p>Folder ID is not valid.</p>}
      {filteredTasks.length === 0 ? (
        <h3>{emptyStateMessages[tab]}</h3>
      ) : (
        filteredTasks.map(({ id, title, description, is_complete }) => {
          return (
            <Task
              key={id}
              title={title}
              description={description}
              isComplete={is_complete}
              onUpdateTask={(updatedTask) =>
                updateTask.mutate({ id, updatedTask })
              }
              onDelete={() => deleteTask.mutate(id)}
            />
          );
        })
      )}
    </div>
  );
};
