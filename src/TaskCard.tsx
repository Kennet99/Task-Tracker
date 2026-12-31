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
      style={{ borderBottom: "1px solid #EBEBEB" }}
    >
      <div className="flex w-full min-w-0 items-center gap-4">
        <Checkbox
          className="shrink-0"
          checked={isComplete}
          onCheckedChange={(checked) =>
            onUpdateTask?.({ is_complete: checked ?? false })
          }
        />
        <div
          className="min-w-0 flex-1 overflow-hidden"
          data-visible={isComplete}
        >
          <div className="relative w-fit max-w-full">
            <h3 className="w-full min-w-0 truncate text-lg font-semibold">
              {title}
            </h3>
            <UnderlineStroke className="organic-underline" />
          </div>
          {description && (
            <div
              className="relative max-w-full min-w-0"
              style={{ "--underline-delay": "100ms" } as React.CSSProperties}
            >
              <p className="w-full min-w-0 truncate text-s text-start">
                {description}
              </p>
              <UnderlineStroke className="organic-underline" />
            </div>
          )}
        </div>
        <div className="ml-auto flex items-center gap-2 opacity-0 transition-opacity group-hover/task:opacity-100 group-focus-within/task:opacity-100">
          <Dialog>
            <DialogTrigger>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button variant="secondary" type="button" size="sm">
                      <PenLine />
                    </Button>
                  }
                />
                <TooltipContent>Edit</TooltipContent>
              </Tooltip>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit {title}</DialogTitle>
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
                  size="sm"
                  variant="destructive"
                  className="w-fit"
                  onClick={onDelete}
                >
                  <Trash />
                </Button>
              }
            />
            <TooltipContent>Delete</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
