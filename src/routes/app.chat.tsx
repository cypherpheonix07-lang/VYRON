/**
 * VYRON — FULL-SCREEN ASSISTANT EXPERIENCE
 * Integrates five specialist personas, the cinematic launch shell, opt-in
 * voice input and locally processed hand-gesture controls with the existing
 * governed Copilot Studio.
 */
import { createFileRoute } from "@tanstack/react-router";
import { VyronAssistantExperience } from "@/components/copilot/VyronAssistantExperience";

export const Route = createFileRoute("/app/chat")({
  head: () => ({
    meta: [
      { title: "VYRON Assistant — Cognitive Intelligence Studio" },
      {
        name: "description",
        content:
          "VYRON conversational intelligence, specialist personas, governed tools, voice and optional hand gesture controls.",
      },
    ],
  }),
  component: ChatPage,
});

function ChatPage() {
  return <VyronAssistantExperience />;
}
