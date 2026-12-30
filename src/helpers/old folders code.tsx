// OLD CODE USING SUPABASE CLIENT & USEEFFECT - NOW USING TANSTACK QUERY WITH HOOKS

const fetchTasks = async (): Promise<Task[]> => {
  const { data, error } = await supabase.from("Tasks").select("*");
  if (error) {
    console.error("Error fetching tasks:", error);
    return [];
  }
  return data ?? [];
};

const createNewFolder = async () => {
  const { name, description } = newFolder;
  const { data, error } = await supabase
    .from("Folders")
    .insert({
      name,
      description,
    })
    .select("id, name, description")
    .single();
  if (error) {
    console.error("Error creating folder:", error);
  } else {
    console.log("Folder created:", data);
    setNewFolder({
      id: 0,
      name: "",
      description: "",
    });
    setFolders(await fetchFolders());
  }
};

const fetchFolders = async (): Promise<Folder[]> => {
  const { data, error } = await supabase
    .from("Folders")
    .select("id, name, description");

  if (error) {
    console.error("Error fetching folders:", error);
    return [];
  }
  console.log("Folders fetched:", data);
  return data ?? [];
};

const updateFolder = async (folderId: number, updatedFolder: Folder) => {
  const { error } = await supabase
    .from("Folders")
    .update({
      name: updatedFolder.name,
      description: updatedFolder.description,
    })
    .eq("id", folderId);
  if (error) {
    console.error("Error updating folder:", error);
  } else {
    setFolders(await fetchFolders());
  }
};

const deleteFolder = async (folderId: number) => {
  const { error } = await supabase.from("Folders").delete().eq("id", folderId);
  if (error) {
    console.error("Error deleting folder:", error);
  } else {
    setFolders(await fetchFolders());
  }
};

useEffect(() => {
  const fetchData = async () => {
    setFolders(await fetchFolders());
    // setTasks(await fetchTasks());
  };
  fetchData();
}, []);
