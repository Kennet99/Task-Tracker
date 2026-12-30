import { useState, useEffect } from "react";
import { supabase } from "./supabase-client";
// import type { Session } from "@supabase/supabase-js";
import "./App.css";
import { Button } from "./components/ui/button";
// import { Input } from "./components/ui/input";
// import { Textarea } from "./components/ui/textarea";
// import TaskCard from "./TaskCard";
// import { Tabs, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Card } from "./components/ui/card";
// import type { Tables, TablesInsert, TablesUpdate } from "./database.types";
import type { Tables } from "./database.types";
import { Edit, Trash } from "lucide-react";
import { useNavigate } from "react-router";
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
import { Input } from "./components/ui/input";
import { pluralise } from "./helpers/helpers";
import { Badge } from "./components/ui/badge";

// Types from database.types
type Folder = Pick<Tables<"Folders">, "id" | "name" | "description">;
type Task = Pick<
  Tables<"Tasks">,
  "id" | "folder_id" | "title" | "description" | "is_complete" | "created_at"
>;

export const Home = () => {
  const [folders, setFolders] = useState<Folder[]>([]);

  const [newFolder, setNewFolder] = useState<Folder>({
    id: 0,
    name: "",
    description: "",
  });

  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);
  const [updatedFolderTitle, setUpdatedFolderTitle] = useState("");
  const [updatedFolderDescription, setUpdatedFolderDescription] = useState("");

  const [tasks, setTasks] = useState<Task[]>([]);

  const createNewFolder = async () => {
    const { name, description } = newFolder;
    const { data, error } = await supabase
      .from("Folders")
      .insert({
        name,
        description,
      })
      .select("id, name, description")
      .single();
    if (error) {
      console.error("Error creating folder:", error);
    } else {
      console.log("Folder created:", data);
      setNewFolder({
        id: 0,
        name: "",
        description: "",
      });
      setFolders(await fetchFolders());
    }
  };

  const fetchFolders = async (): Promise<Folder[]> => {
    const { data, error } = await supabase
      .from("Folders")
      .select("id, name, description");

    if (error) {
      console.error("Error fetching folders:", error);
      return [];
    }
    console.log("Folders fetched:", data);
    return data ?? [];
  };

  const updateFolder = async (folderId: number, updatedFolder: Folder) => {
    const { error } = await supabase
      .from("Folders")
      .update({
        name: updatedFolder.name,
        description: updatedFolder.description,
      })
      .eq("id", folderId);
    if (error) {
      console.error("Error updating folder:", error);
    } else {
      setFolders(await fetchFolders());
    }
  };

  const deleteFolder = async (folderId: number) => {
    const { error } = await supabase
      .from("Folders")
      .delete()
      .eq("id", folderId);
    if (error) {
      console.error("Error deleting folder:", error);
    } else {
      setFolders(await fetchFolders());
    }
  };

  const fetchTasks = async (): Promise<Task[]> => {
    const { data, error } = await supabase.from("Tasks").select("*");
    if (error) {
      console.error("Error fetching tasks:", error);
      return [];
    }
    return data ?? [];
  };

  useEffect(() => {
    const fetchData = async () => {
      setFolders(await fetchFolders());
      setTasks(await fetchTasks());
    };
    fetchData();
  }, []);

  const navigate = useNavigate();
  const navigateToSelectedFolder = (folderId: number) => {
    navigate(`/folders/${folderId}`);
  };

  return (
    // <div className="form-container">
    <div id="form-wrapper" className="flex flex-col gap-4">
      <div
        id="folder-top-section"
        className="flex justify-between items-center mb-4"
      >
        <h1 className="text-left">My folders</h1>
        {/* New folder dialog */}
        <Dialog>
          <DialogTrigger className="items-start">
            <Button className="w-fit">New folder</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a new folder</DialogTitle>
              {/* <DialogDescription>
                Enter the details for the new folder.
              </DialogDescription> */}
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <Input
                type="text"
                placeholder="Folder Name"
                value={newFolder.name}
                onChange={(e) =>
                  setNewFolder({ ...newFolder, name: e.target.value })
                }
                className="input"
              />
              <Input
                placeholder="Folder Description"
                value={newFolder.description ?? ""}
                onChange={(e) =>
                  setNewFolder({ ...newFolder, description: e.target.value })
                }
                className="input"
              />
            </div>
            <DialogFooter>
              <DialogClose>
                <Button onClick={createNewFolder}>Create</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit folder dialog */}
      <Dialog
        open={editingFolder !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditingFolder(null);
            setUpdatedFolderTitle("");
            setUpdatedFolderDescription("");
          }
        }}
      >
        {/* <DialogTrigger className="items-start"></DialogTrigger> */}
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update folder</DialogTitle>
            {/* <DialogDescription>
                Enter the details for the new folder.
              </DialogDescription> */}
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Input
              type="text"
              placeholder="Folder Name"
              value={updatedFolderTitle}
              onChange={(e) => setUpdatedFolderTitle(e.target.value)}
              className="input"
            />
            <Input
              placeholder="Folder Description"
              value={updatedFolderDescription}
              onChange={(e) => setUpdatedFolderDescription(e.target.value)}
              className="input"
            />
          </div>
          <DialogFooter>
            <DialogClose>
              <Button
                onClick={async () => {
                  if (!editingFolder) return;

                  await updateFolder(editingFolder.id, {
                    ...editingFolder,
                    name: updatedFolderTitle,
                    description: updatedFolderDescription,
                  });

                  setEditingFolder(null);
                  setUpdatedFolderTitle("");
                  setUpdatedFolderDescription("");
                }}
              >
                Update
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {folders.map((folder) => {
        const { id, name, description } = folder;
        const tasksInFolder = tasks.filter((task) => task.folder_id === id);
        return (
          <div className="flex flex-col gap-2" key={id}>
            <Card className="flex flex-col gap-2 p-5">
              <div
                id="folder-title-wrapper"
                className="flex justify-between items-center"
              >
                <h3 className="text-left text-lg font-semibold items-center justify-center">
                  {id} • {name}
                </h3>
                <Badge variant="secondary">
                  {pluralise("task", tasksInFolder.length)}
                </Badge>
              </div>
              <p className="text-left text-sm text-muted-foreground pb-2">
                {description}
              </p>
              <div className="flex gap-2 justify-between">
                <Button
                  className="w-fit"
                  onClick={() => {
                    navigateToSelectedFolder(id);
                  }}
                >
                  Open
                </Button>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    className="w-fit"
                    onClick={() => {
                      setEditingFolder(folder);
                      setUpdatedFolderTitle(name);
                      setUpdatedFolderDescription(description ?? "");
                    }}
                  >
                    <Edit />
                  </Button>
                  <Button
                    variant="destructive"
                    className="w-fit"
                    onClick={() => deleteFolder(id)}
                  >
                    <Trash />
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        );
      })}
    </div>
  );
};
