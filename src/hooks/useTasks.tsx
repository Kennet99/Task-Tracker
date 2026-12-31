import {
  // useQuery,
  useSuspenseQuery,
  useQueryClient,
  useMutation,
} from "@tanstack/react-query";
import type { UpdatedTask, NewTask } from "../api/tasks";
import { fetchTasks, createTask, updateTask, deleteTask } from "../api/tasks";

type UpdateTaskParams = {
  id: number;
  updatedTask: UpdatedTask;
};

export function useCreateTask(email: string, folderId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (newTask: NewTask) => createTask(email, newTask),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", folderId] });
    },
  });
}

export function useTasks(folderId?: number) {
  return useSuspenseQuery({
    queryKey: ["tasks", folderId],
    queryFn: () => fetchTasks(folderId),
  });
}

export function useUpdateTask(folderId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updatedTask }: UpdateTaskParams) =>
      updateTask(id, updatedTask),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", folderId] });
    },
  });
}

export function useDeleteTask(folderId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", folderId] });
    },
  });
}
