import { supabase } from "../supabase-client";
import type { Tables } from "../database.types";

export type Folder = Pick<Tables<"Folders">, "id" | "name" | "description">;
export type NewFolder = Omit<Tables<"Folders">, "user_id" | "created_at">;

export async function createFolder(newFolder: NewFolder) {
  const { name, description } = newFolder;
  const { data, error } = await supabase
    .from("Folders")
    .insert({ name, description })
    .select("id, name, description")
    .single();
  if (error) {
    console.error("Error creating folder:", error);
  }
  return data ?? null;
}

export async function getFolders() {
  const { data, error } = await supabase
    .from("Folders")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Error fetching folders:", error);
  }
  return data ?? [];
}

export async function updateFolder(folderId: number, updatedFolder: Folder) {
  const { error } = await supabase
    .from("Folders")
    .update({
      name: updatedFolder.name,
      description: updatedFolder.description,
    })
    .eq("id", folderId);
  if (error) {
    console.error("Error updating folder:", error);
  }
}

export async function deleteFolder(folderId: number) {
  const { error } = await supabase.from("Folders").delete().eq("id", folderId);
  if (error) {
    console.error("Error deleting folder:", error);
  }
}
