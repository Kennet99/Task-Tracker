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
  const [authMessage, setAuthMessage] = useState("");

  const handleSignUp = async (e: FormEvent) => {
    e.preventDefault();
    setAuthMessage("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setAuthMessage(
        error.code === "user_already_exists" || error.code === "email_exists"
          ? "An account with this email is already registered."
          : error.message,
      );
      return;
    }
  };

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setAuthMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setAuthMessage(
        error.code === "invalid_credentials"
          ? "Incorrect email or password."
          : error.message,
      );
    }
  };

  return (
    <>
      <h1 className="text-2xl font-bold mb-4 mt-5">Task tracker</h1>
      <Tabs
        value={authType}
        onValueChange={(value) => {
          setAuthType(value);
          console.log("Selected tab", value);
        }}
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
        {authMessage && <p className="text-red-500">{authMessage}</p>}
      </form>
    </>
  );
};
