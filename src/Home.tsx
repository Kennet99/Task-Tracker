import { useState, useEffect } from "react";
import { supabase } from "./supabase-client";
// import type { Session } from "@supabase/supabase-js";
import "./App.css";
import { Button } from "./components/ui/button";
// import { Input } from "./components/ui/input";
// import { Textarea } from "./components/ui/textarea";
// import TaskCard from "./TaskCard";
// import { Tabs, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Card } from "./components/ui/card";
import type { Tables, TablesInsert, TablesUpdate } from "./database.types";
import { Edit, Trash } from "lucide-react";
import { useNavigate } from "react-router";

// Types from database.types

type Folder = Pick<Tables<"Folders">, "id" | "name" | "description">;

export const Home = () => {
  const [folders, setFolders] = useState<Folder[]>([]);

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

  useEffect(() => {
    const fetchData = async () => {
      setFolders(await fetchFolders());
    };
    fetchData();
  }, []);

  const navigate = useNavigate();
  const navigateToSelectedFolder = (folderId: number) => {
    navigate(`/folders/${folderId}`);
  };

  return (
    <div className="form-container">
      {folders.map((folder) => {
        const { id, name, description } = folder;
        return (
          <>
            <h1 className="text-left">My folders</h1>
            <Button className="w-fit">New folder</Button>
            <Card className="flex flex-col gap-2 p-5" key={id}>
              <pre>{JSON.stringify(folder.id, null, 2)}</pre>
              <h3 className="text-left text-lg font-semibold">{name}</h3>
              <p className="text-left text-sm text-muted-foreground pb-2">
                {description}
              </p>
              <div className="flex gap-2 justify-between">
                <Button
                  className="w-fit"
                  onClick={() => {
                    navigateToSelectedFolder(id);
                  }}
                >
                  Open
                </Button>
                <div className="flex gap-2">
                  <Button variant="secondary" className="w-fit">
                    <Edit />
                  </Button>
                  <Button variant="destructive" className="w-fit">
                    <Trash />
                  </Button>
                </div>
              </div>
            </Card>
          </>
        );
      })}
    </div>
  );
};
