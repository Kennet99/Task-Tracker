import "./App.css";
import { useState } from "react";
import { Alert, AlertAction } from "./components/ui/alert";
// import { Badge } from "./components/ui/badge";
import { Button } from "./components/ui/button";
import { Checkbox } from "./components/ui/checkbox";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import { Trash } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
// import type { CSSProperties } from "react";

import type { UpdatedTask } from "./TaskManager";
// import { Check } from "lucide-react";

type TaskCardProps = {
  title: string;
  description: string;
  isComplete: boolean;
  onDelete: () => void;
  onUpdateTask?: (updatedTask: UpdatedTask) => void;
};

export default function TaskCard({
  title,
  description,
  isComplete,
  onDelete,
  onUpdateTask,
}: TaskCardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [updatedTitle, setUpdatedTitle] = useState(title);
  const [updatedDescription, setUpdatedDescription] = useState(description);

  return (
    <Alert className="group/alert">
      {/* <Alert className="w-full"> */}
      {/* {isComplete && (
        <p className="text-sm">
          <Badge>Complete</Badge>
        </p>
      )} */}
      <div className="flex gap-6 items-center">
        <Checkbox
          checked={isComplete}
          onCheckedChange={(checked) =>
            onUpdateTask?.({ is_complete: checked ?? false })
          }
        />
        {/* <div>
          {isComplete ? (
            <>
              <h3 className="text-lg font-bold truncate max-w-m line-through">
                {title}
              </h3>
              <p className="text-sm truncate max-w-md line-through">
                {description}
              </p>
            </>
          ) : null}
          {!isComplete && (
            <>
              <h3 className="text-lg font-bold truncate max-w-m">{title}</h3>
              <p className="text-sm truncate max-w-md">{description}</p>
            </>
          )}
        </div> */}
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
      </div>

      <AlertAction className="opacity-0 group-hover/alert:opacity-100 display flex gap-2 flex-row items-center align-center">
        <Dialog open={isDialogOpen}>
          <DialogTrigger>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button onClick={() => setIsDialogOpen(true)} type="button">
                    <PenLine />{" "}
                  </Button>
                }
              />
              <TooltipContent>Delete Task</TooltipContent>
            </Tooltip>
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Task</DialogTitle>
              <DialogDescription>Update the task details.</DialogDescription>
            </DialogHeader>
            <Input
              type="text"
              placeholder="Title"
              defaultValue={updatedTitle}
              onChange={(e) => setUpdatedTitle(e.target.value)}
            />
            <Textarea
              placeholder="Description"
              defaultValue={updatedDescription}
              onChange={(e) => setUpdatedDescription(e.target.value)}
            />
            <div className="flex gap-2 flex-row justify-between">
              <Button
                onClick={() => setIsDialogOpen(false)}
                type="button"
                variant="destructive"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setIsDialogOpen(false);
                  onUpdateTask?.({
                    title: updatedTitle,
                    description: updatedDescription,
                    is_complete: isComplete,
                  });
                }}
              >
                Save
              </Button>
            </div>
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
      </AlertAction>
    </Alert>
  );
}
