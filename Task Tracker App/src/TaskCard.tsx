import { Alert, AlertAction } from "./components/ui/alert";
// import { Badge } from "./components/ui/badge";
import { Button } from "./components/ui/button";
import { Checkbox } from "./components/ui/checkbox";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./components/ui/dialog";

import type { UpdatedTask } from "./App";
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
  return (
    <Alert className="group/alert">
      {/* <Alert className="w-full"> */}
      {/* {isComplete && (
        <p className="text-sm">
          <Badge>Complete</Badge>
        </p>
      )} */}
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="text-sm">{description}</p>

      <AlertAction className="opacity-0 group-hover/alert:opacity-100">
        <Dialog>
          <DialogTrigger>
            <Button>Edit</Button>
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Task</DialogTitle>
              <DialogDescription>Update the task details.</DialogDescription>
            </DialogHeader>
            <Input
              type="text"
              placeholder="Title"
              defaultValue={title}
              // onChange={(e) => setUpdatedTitle(e.target.value)}
            />
            <Textarea
              placeholder="Description"
              defaultValue={description}
              // onChange={(e) => setUpdatedDescription(e.target.value)}
            />
            <Button
              onClick={() =>
                onUpdateTask?.({ title, description, is_complete: isComplete })
              }
            >
              Save
            </Button>
            <Button onClick={() => {}}>Cancel</Button>
          </DialogContent>
        </Dialog>

        <Button variant="destructive" className="w-fit" onClick={onDelete}>
          Delete
        </Button>
      </AlertAction>
      <Checkbox
        checked={isComplete}
        onCheckedChange={(checked) =>
          onUpdateTask?.({ is_complete: checked ?? false })
        }
      />
    </Alert>
  );
}
