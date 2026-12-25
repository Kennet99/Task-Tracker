import { useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "./supabase-client";
import { Input } from "./components/ui/input";
import { Button } from "./components/ui/button";

export const Auth = () => {
  //   const [isSigningUp, setIsSigningUp] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignUp = async (e: FormEvent) => {
    e.preventDefault();

    const { error } = await supabase.auth.signUp({
      email,
      password,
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
      <h1>Sign In / Sign Up</h1>
      <form onSubmit={handleSignIn}>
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

        <Button type="submit">Sign in</Button>
        <Button type="button" onClick={handleSignUp}>
          Sign up
        </Button>
      </form>
    </>
  );
};
