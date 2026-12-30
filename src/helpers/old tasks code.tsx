// OLD CODE USING SUPABASE CLIENT & USEEFFECT - NOW USING TANSTACK QUERY WITH HOOKS
const addTask = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const { title } = newTask || {};
  const email = session?.user?.email;
  if (!email) {
    console.error("Cannot add task: the signed-in user has no email address.");
    return;
  }

  const { data, error } = await supabase
    .from("Tasks")
    .insert({
      title,
      email,
      description: newTask.description,
      folder_id: folderId,
    })
    .select("id, title, description, email, is_complete")
    .single();
  if (error) {
    console.error("Error adding task:", error);
  } else {
    console.log("Task added:", data);
    //   setTasks((prevTasks) => [...prevTasks, data]);
    setNewTask({
      title: "",
      description: "",
      // email: session?.user?.email,
      folder_id: folderId,
    });
    //   fetchTasks();
  }
};

const fetchTasks = async (): Promise<Task[]> => {
  const { data, error } = await supabase
    .from("Tasks")
    .select(
      // "id, title, description, email, status_id, Status(id, name), is_complete",
      "*",
    )
    .order("created_at", { ascending: true });
  if (error) {
    console.error("Error fetching tasks:", error);
    return [];
  }
  console.log("Tasks fetched:", data);
  return (
    data?.map((task) => {
      const { id, title, description, email, is_complete } = task || {};
      return {
        id,
        title,
        description,
        is_complete,
        email,
        status_id: task.status_id ?? null,
        created_at: task.created_at ?? null,
        folder_id: task.folder_id ?? null,
      };
    }) ?? []
  );
};

const fetchTasksByFolderId = async (folderId: number): Promise<Task[]> => {
  const { data, error } = await supabase
    .from("Tasks")
    .select("*")
    .eq("folder_id", folderId)
    .order("created_at", { ascending: true });
  if (error) {
    console.error("Error fetching tasks by folder ID:", error);
    return [];
  }
  return data ?? [];
};

const deleteTask = async (id: number) => {
  const { error } = await supabase.from("Tasks").delete().eq("id", id);
  if (error) {
    console.error("Error deleting task:", error);
  } else {
    setTasks(await fetchTasks());
  }
};

// const updateTask = async (
//   id: number,
//   updatedTask: UpdatedTask,
//   // folderId: number,
// ) => {
//   const { error } = await supabase
//     .from("Tasks")
//     .update(updatedTask)
//     // .eq("folder_id", folderId)
//     .eq("id", id);
//   if (error) {
//     console.error("Error updating task:", error);
//   } else {
//     setTasks(await fetchTasks());
//     console.log("Task updated successfully", updatedTask);
//   }
// };

const updateTaskInFolder = async (
  id: number,
  updatedTask: UpdatedTask,
  folderId: number,
) => {
  const { error } = await supabase
    .from("Tasks")
    .update(updatedTask)
    .eq("folder_id", folderId)
    .eq("id", id);
  if (error) {
    console.error("Error updating task in folder:", error);
  } else {
    setTasks(await fetchTasksByFolderId(folderId));
    console.log("Task updated successfully in folder", updatedTask);
  }
};

useEffect(() => {
  const fetchData = async () => {
    // setTasks(await fetchTasks());
    setTasks(await fetchTasksByFolderId(Number(folderId)));
  };
  fetchData();
}, [folderId]);

useEffect(() => {
  const channel = supabase.channel("Tasks-channel");
  channel
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "Tasks" },
      (payload) => {
        switch (payload.eventType) {
          case "INSERT": {
            const newTask = payload.new as Task;
            setTasks((prevTasks) => [...prevTasks, newTask]);
            break;
          }
          case "UPDATE": {
            const updatedTask = payload.new as Task;
            setTasks((prevTasks) =>
              prevTasks.map((task) =>
                task.id === updatedTask.id ? updatedTask : task,
              ),
            );
            break;
          }
          case "DELETE": {
            const deletedTask = payload.old as Task;
            setTasks((prevTasks) =>
              prevTasks.filter((task) => task.id !== deletedTask.id),
            );
            break;
          }
        }
      },
    )
    .subscribe((status) => {
      console.log("Subscribed to Tasks channel with status:", status);
    });
  return () => {
    supabase.removeChannel(channel);
  };
}, []);
