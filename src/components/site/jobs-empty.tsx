import { ArrowRight, Briefcase, MessageCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { EmptyState } from "./empty-state";

export function JobsEmpty({ compact = false }: { compact?: boolean }) {
  return (
    <EmptyState
      icon={Briefcase}
      title="New job openings will appear here"
      action={
        <>
          <Link to="/register" className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">Create a worker profile <ArrowRight className="size-4" /></Link>
          <Link to="/contact" className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-bold text-navy transition hover:border-primary"><MessageCircle className="size-4 text-primary" /> {compact ? "Ask about hiring" : "Contact our team"}</Link>
        </>
      }
    >
      {compact
        ? "There are no public vacancies posted yet. Create a free profile so employers can discover your skills, or speak to our team about your household needs."
        : "We only show vacancies shared with and reviewed by our team. When new openings are published, you will find the latest opportunities here. Until then, a free worker profile is the best way to be discovered."}
    </EmptyState>
  );
}
