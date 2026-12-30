import { useState, useEffect } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase-client";
// import { TaskManager } from "./TaskManager";
import { Auth } from "./Auth";
import { Button } from "./components/ui/button";
import { Home } from "./Home";
import { useSession } from "./hooks/useSessionContext";
import { TaskManager } from "./TaskManager";

// API reference:
// https://<PROJECT_REF>.supabase.co/rest/v1/<table>?apikey=<PUBLISHABLE_KEY>

export const App = () => {
  const [session, setSession] = useState<Session | null>(null);

  const logOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setSession(data.session);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      },
    );

    return () => {
      isMounted = false;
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
          <Home />
          {/* <TaskManager session={session} /> */}
        </>
      )}
    </>
  );
};
