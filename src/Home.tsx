import { useState } from "react";
import { useSession } from "./hooks/useSessionContext";
// import { supabase } from "./supabase-client";
import "./App.css";
import { Button } from "./components/ui/button";
import { Card } from "./components/ui/card";
// import type { Tables, TablesInsert, TablesUpdate } from "./database.types";
import { Edit, FolderPlusCorner, LogOut, Trash } from "lucide-react";
import { useNavigate } from "react-router";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./components/ui/dialog";
import { Input } from "./components/ui/input";
import { pluralise } from "./helpers/helpers";
import { Badge } from "./components/ui/badge";
import {
  useCreateFolder,
  useGetFolders,
  useUpdateFolder,
  useDeleteFolder,
} from "./hooks/useFolders";
import { useTasks } from "./hooks/useTasks";
import type { Folder, NewFolder } from "./api/folders";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./components/ui/tooltip";

export const Home = ({ onLogOut }: { onLogOut: () => void }) => {
  const session = useSession();

  const [newFolder, setNewFolder] = useState<Folder>({
    id: 0,
    name: "",
    description: "",
  });

  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);
  const [updatedFolderTitle, setUpdatedFolderTitle] = useState("");
  const [updatedFolderDescription, setUpdatedFolderDescription] = useState("");

  const folders = useGetFolders();
  const tasks = useTasks();
  const createFolder = useCreateFolder();
  const deleteFolder = useDeleteFolder();
  const updateFolder = useUpdateFolder();

  const navigate = useNavigate();
  const navigateToSelectedFolder = (folderId: number) => {
    navigate(`/folders/${folderId}`);
  };

  return (
    <div
      id="form-wrapper"
      className="flex flex-col gap-4 max-w-[640px] w-full p-4"
    >
      <div className="flex justify-between mt-4 mb-4 items-center">
        <p className="text-sm font-semibold text-muted-foreground">{`Welcome, ${session?.session?.user.email}`}</p>
        <Button className="w-fit" onClick={onLogOut} variant="secondary">
          <LogOut />
        </Button>
      </div>
      <div
        id="folder-top-section"
        className="flex justify-between items-center mb-4"
      >
        <h1 className="text-2xl font-semibold text-start">My folders</h1>
        {/* New folder dialog */}
        <Dialog>
          <DialogTrigger className="items-start">
            <Button className="w-fit" variant="secondary">
              <FolderPlusCorner /> New folder
            </Button>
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
                placeholder="Folder description (optional)"
                value={newFolder.description ?? ""}
                onChange={(e) =>
                  setNewFolder({ ...newFolder, description: e.target.value })
                }
                className="input"
              />
            </div>
            <DialogFooter>
              <DialogClose>
                <Button
                  onClick={() => {
                    createFolder.mutate(newFolder as NewFolder);
                    setNewFolder({ id: 0, name: "", description: "" });
                  }}
                >
                  Create
                </Button>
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
            <DialogTitle>Update {editingFolder?.name}</DialogTitle>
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
              placeholder="Folder description (optional)"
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

                  // await updateFolder(editingFolder.id, {
                  //   ...editingFolder,
                  //   name: updatedFolderTitle,
                  //   description: updatedFolderDescription,
                  // });

                  updateFolder.mutate({
                    id: editingFolder.id,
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

      {!folders?.data?.length && <p>You do not have any folders.</p>}
      {folders.data?.map((folder) => {
        const { id, name, description } = folder;
        // Filter tasks that belong to the current folder by matching task ID with folder ID
        const tasksInFolder =
          tasks.data?.filter((task) => task.folder_id === id) ?? [];
        return (
          <div className="group/folder flex flex-col mb-2" key={id}>
            <Card className="flex flex-col gap-0 p-5">
              <div
                id="folder-title-wrapper"
                className={`flex justify-between items-center ${!description ? "pb-4" : ""}`}
              >
                <h3 className="text-left text-lg font-semibold items-center justify-center truncate">
                  {name}
                </h3>
                <Badge variant="secondary">
                  {pluralise("task", tasksInFolder.length)}
                </Badge>
              </div>
              {description && (
                <p className="text-left text-sm text-muted-foreground pt-1 pb-4 truncate">
                  {description}
                </p>
              )}
              <div className="flex gap-2 justify-between">
                <Button
                  className="w-fit"
                  onClick={() => {
                    navigateToSelectedFolder(id);
                  }}
                >
                  View tasks
                </Button>
                <div className="group-hover/folder:opacity-100 flex gap-2 opacity-0 transition-opacity">
                  <Tooltip>
                    <TooltipTrigger
                      render={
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
                      }
                    />
                    <TooltipContent>Edit</TooltipContent>
                  </Tooltip>
                  <Dialog>
                    <DialogTrigger>
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <Button
                              variant="destructive"
                              className="w-fit"
                              // onClick={() => deleteFolder.mutate(id)}
                            >
                              <Trash />
                            </Button>
                          }
                        />
                        <TooltipContent>Delete</TooltipContent>
                      </Tooltip>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Delete {name}?</DialogTitle>
                        <DialogDescription>
                          This will permanently delete{" "}
                          <span className="font-semibold">{name}</span>
                          {tasksInFolder.length > 0 ? " and " : undefined}
                          {tasksInFolder.length > 0 && (
                            <span className="font-semibold">
                              {pluralise("task", tasksInFolder.length)}
                            </span>
                          )}
                          .
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <DialogClose>
                          <Button variant="secondary">Cancel</Button>
                        </DialogClose>

                        <Button
                          variant="destructive"
                          onClick={() => deleteFolder.mutate(id)}
                        >
                          Delete
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </Card>
          </div>
        );
      })}
    </div>
  );
};
