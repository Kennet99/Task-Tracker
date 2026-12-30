import { useState, useEffect } from "react";
import { supabase } from "../supabase-client";
import type { Session } from "@supabase/supabase-js";

// type SessionHook = {
//   session: Session | null;
//   logOut: () => Promise<void>;
// };

export const useSession = () => {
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
  return { session, logOut };
};
