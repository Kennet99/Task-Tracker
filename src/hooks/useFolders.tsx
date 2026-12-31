import {
  //   useQuery,
  useQueryClient,
  useMutation,
  useSuspenseQuery,
} from "@tanstack/react-query";
import type { NewFolder } from "../api/folders";
import {
  getFolders,
  createFolder,
  updateFolder,
  deleteFolder,
} from "../api/folders";

type UpdateFolderParams = {
  id: number;
  name: string;
  description: string;
  //   updatedFolder: Folder;
};

export function useCreateFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (newFolder: NewFolder) => createFolder(newFolder),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["folders"] });
    },
  });
}

export function useGetFolders() {
  return useSuspenseQuery({
    queryKey: ["folders"],
    queryFn: getFolders,
  });
}

export function useUpdateFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name, description }: UpdateFolderParams) =>
      updateFolder(id, { id, name, description }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["folders"] });
    },
  });
}

export function useDeleteFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteFolder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["folders"] });
    },
  });
}
