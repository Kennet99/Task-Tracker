import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import type { UpdatedTask, NewTask } from "../api/tasks";
import { fetchTasks, addTask, updateTask, deleteTask } from "../api/tasks";

export function useTasks(folderId: number) {
  return useQuery({
    queryKey: ["tasks", folderId],
    queryFn: () => fetchTasks(folderId),
  });
}

export function useAddTask(email: string, folderId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (newTask: NewTask) => addTask(email, newTask),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", folderId] });
    },
  });
}

export function useUpdateTask(newTask: UpdatedTask, folderId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => updateTask(id, newTask),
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
