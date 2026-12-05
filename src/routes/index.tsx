import { createFileRoute } from "@tanstack/react-router";
import { ApoloApp } from "@/components/apolo-app";

export const Route = createFileRoute("/")({ component: ApoloApp });
