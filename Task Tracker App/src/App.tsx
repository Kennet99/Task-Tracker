import { useState, useEffect } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase-client";
import { TaskManager } from "./TaskManager";
import { Auth } from "./Auth";
import { Button } from "./components/ui/Button";

export const App = () => {
  const [session, setSession] = useState<Session | null>(null);

  const fetchSession = async () => {
    const currentSession = await supabase.auth.getSession();
    console.log("Current session:", currentSession);
    setSession(currentSession.data.session);
  };

  const logOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

  useEffect(() => {
    fetchSession();
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
      },
    );
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  return (
    <>
      {!session ? (
        <>
          {" "}
          <Auth />
        </>
      ) : (
        <>
          <Button className="w-fit" onClick={logOut}>
            Log out
          </Button>
          <TaskManager session={session} />
        </>
      )}
    </>
  );
};
