import "./App.css";
import { useState } from "react";
import { Button } from "./components/ui/button";
import { Checkbox } from "./components/ui/checkbox";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import { Trash } from "lucide-react";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./components/ui/tooltip";

import { PenLine } from "lucide-react";
import { UnderlineStroke } from "./components/custom/underline-stroke";
import type { UpdatedTask } from "./TaskManager";

type TaskCardProps = {
  title: string;
  description: string;
  isComplete: boolean;
  onDelete: () => void;
  onUpdateTask?: (updatedTask: UpdatedTask) => void;
};

export default function Task({
  title,
  description,
  isComplete,
  onDelete,
  onUpdateTask,
}: TaskCardProps) {
  const [updatedTitle, setUpdatedTitle] = useState(title);
  const [updatedDescription, setUpdatedDescription] = useState(description);

  return (
    <div
      id="task-item"
      className="group/task pt-3 pb-3"
      style={{ borderBottom: "1px solid #ccc" }}
    >
      <div className="flex gap-6 items-center">
        <Checkbox
          checked={isComplete}
          onCheckedChange={(checked) =>
            onUpdateTask?.({ is_complete: checked ?? false })
          }
        />
        <div data-visible={isComplete}>
          <div className="relative w-fit max-w-full">
            <h3 className="max-w-md truncate text-lg font-bold">{title}</h3>
            <UnderlineStroke className="organic-underline" />
          </div>

          <div
            className="relative w-fit max-w-full"
            style={{ "--underline-delay": "100ms" } as React.CSSProperties}
          >
            <p className="max-w-md truncate text-sm">{description}</p>
            <UnderlineStroke className="organic-underline" />
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2 opacity-0 transition-opacity group-hover/task:opacity-100 group-focus-within/task:opacity-100">
          <Dialog>
            <DialogTrigger>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      // onClick={() => setIsDialogOpen(true)}
                      variant="secondary"
                      type="button"
                    >
                      <PenLine />
                    </Button>
                  }
                />
                <TooltipContent>Edit task</TooltipContent>
              </Tooltip>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit task</DialogTitle>
                {/* <DialogDescription>Update the task details.</DialogDescription> */}
              </DialogHeader>
              <Input
                type="text"
                placeholder="Title"
                defaultValue={updatedTitle}
                onChange={(e) => setUpdatedTitle(e.target.value)}
              />
              <Textarea
                className="max-h-10"
                placeholder="Description"
                defaultValue={updatedDescription}
                onChange={(e) => setUpdatedDescription(e.target.value)}
              />
              <DialogFooter>
                <DialogClose>
                  {/* <Button
                    type="button"
                    variant="destructive"
                  >
                    Cancel
                  </Button> */}
                  <Button
                    onClick={() => {
                      onUpdateTask?.({
                        title: updatedTitle,
                        description: updatedDescription,
                        is_complete: isComplete,
                      });
                    }}
                  >
                    Save
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="destructive"
                  className="w-fit"
                  onClick={onDelete}
                >
                  <Trash />
                </Button>
              }
            />
            <TooltipContent>Delete Task</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
