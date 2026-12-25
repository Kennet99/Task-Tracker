import { Alert } from "./components/ui/alert";
import { Badge } from "./components/ui/badge";

// import type { StatusOption } from "./App";

type TaskCardProps = {
  title: string;
  description: string;
  status?: string;
};

export default function TaskCard({
  title,
  description,
  status,
}: TaskCardProps) {
  return (
    <Alert className="w-full">
      {status && (
        <p className="text-sm">
          <Badge>{status}</Badge>
        </p>
      )}
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="text-sm">{description}</p>
    </Alert>
  );
}
