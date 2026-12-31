import { supabase } from "../supabase-client";
import type { Tables, TablesInsert, TablesUpdate } from "../database.types";

export type Task = Tables<"Tasks">;
export type NewTask = Pick<
  TablesInsert<"Tasks">,
  "title" | "description" | "folder_id" | "email"
>;
export type UpdatedTask = Pick<
  TablesUpdate<"Tasks">,
  "title" | "description" | "is_complete"
>;

export async function createTask(
  email: string,
  newTask: NewTask,
): Promise<Task | null> {
  const { data, error } = await supabase
    .from("Tasks")
    .insert(newTask)
    .select("*")
    .single();
  if (error) {
    console.error("Error adding task:", error);
    return null;
  }
  return data ?? null;
}

export async function fetchTasks(folderId?: number): Promise<Task[]> {
  let query = supabase
    .from("Tasks")
    .select("*")
    .order("created_at", { ascending: true });

  if (folderId !== undefined) {
    query = query.eq("folder_id", folderId);
  }

  const { data, error } = await query;

  if (error) {
    // console.error("Error fetching tasks:", error);
    throw new Error(`Error fetching tasks: ${error.message}`);
    // return [];
  }

  return data ?? [];
}

export async function updateTask(
  id: number,
  updatedTask: UpdatedTask,
): Promise<Task | null> {
  const { data, error } = await supabase
    .from("Tasks")
    .update(updatedTask)
    .eq("id", id)
    .select("*")
    .single();
  if (error) {
    console.error("Error updating task:", error);
    return null;
  }
  return data ?? null;
}

export async function deleteTask(id: number) {
  const { error } = await supabase.from("Tasks").delete().eq("id", id);
  if (error) {
    console.error("Error deleting task:", error);
  }
}
