import { useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "./supabase-client";
import { Input } from "./components/ui/input";
import { Button } from "./components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "./components/ui/tabs";

type AuthType = "signIn" | "signUp";

export const Auth = () => {
  const [authType, setAuthType] = useState<AuthType>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignUp = async (e: FormEvent) => {
    e.preventDefault();

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      console.error("Error signing up:", error.message);
    }
  };

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("Error signing in:", error.message);
    }
  };

  return (
    <>
      <h1 className="text-2xl font-bold mb-4 mt-5">Task tracker</h1>
      <Tabs
        value={authType}
        onValueChange={(value) => setAuthType(value)}
        className="mb-4 items-start justify-start"
      >
        <TabsList>
          <TabsTrigger value="signIn">Sign In</TabsTrigger>
          <TabsTrigger value="signUp">Sign Up</TabsTrigger>
        </TabsList>
      </Tabs>
      <form
        className="flex flex-col gap-4 w-[300px]"
        onSubmit={authType === "signIn" ? handleSignIn : handleSignUp}
      >
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Button type="submit">
          {authType === "signIn" ? "Sign in" : "Sign up"}
        </Button>

        {/* <Button type="button" onClick={handleSignIn}>
          Sign in
        </Button>
        <Button type="button" onClick={handleSignUp}>
          Sign up
        </Button> */}
      </form>
    </>
  );
};
