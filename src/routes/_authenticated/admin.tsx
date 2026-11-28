import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, Users, BadgeCheck, CreditCard, Flag, LogOut, Star, Briefcase } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin — HomeStaff Zimbabwe" },
      { name: "description", content: "HomeStaff Zimbabwe admin area." },
      { property: "og:title", content: "Admin — HomeStaff Zimbabwe" },
      { property: "og:description", content: "HomeStaff Zimbabwe admin area." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  beforeLoad: async ({ context }) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.user.id)
      .eq("role", "admin")
      .maybeSingle();
    return { isAdmin: !!data };
  },
  component: AdminPage,
});

const SECTIONS = [
  { icon: Users, title: "Worker registrations", text: "Review new sign-ups, photos and CVs." },
  { icon: BadgeCheck, title: "Approve or reject", text: "Profiles go live only after you approve." },
  { icon: CreditCard, title: "Confirm payments", text: "Turn on boosts after you confirm payment." },
  { icon: Star, title: "Featured listings", text: "Manage 7-day and 30-day boosts." },
  { icon: Briefcase, title: "Employers", text: "See and manage employer accounts." },
  { icon: Flag, title: "Reports", text: "Review complaints and remove fraud." },
];

function AdminPage() {
  const { user, isAdmin } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-primary">
            <ShieldCheck className="h-4 w-4 shrink-0" /> Admin area
          </p>
          <h1 className="mt-1 truncate text-2xl font-extrabold text-navy sm:text-3xl">Dashboard</h1>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
        <button onClick={signOut} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold text-navy hover:bg-muted">
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>

      {!isAdmin ? (
        <div className="mt-8 rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold text-navy">No admin access</h2>
          <p className="mt-1 text-sm text-muted-foreground">This account is signed in but is not an admin of HomeStaff Zimbabwe.</p>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {["Total workers", "Pending approval", "Active boosts", "Revenue"].map((label) => (
              <div key={label} className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs font-medium text-muted-foreground">{label}</p>
                <p className="mt-1 text-2xl font-extrabold text-navy">—</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Numbers appear here once worker registration is switched on.</p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SECTIONS.map((s) => (
              <div key={s.title} className="rounded-xl border border-border bg-card p-5">
                <s.icon className="h-5 w-5 text-primary" />
                <h3 className="mt-3 font-bold text-navy">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
                <span className="mt-3 inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">Coming next</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
