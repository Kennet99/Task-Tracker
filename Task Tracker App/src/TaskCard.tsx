import React from "react";
// import { Card } from "./components/ui/card";

type TaskCardProps = {
  title: string;
  description: string;
};

export default function TaskCard({ title, description }: TaskCardProps) {
  return (
    <div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
