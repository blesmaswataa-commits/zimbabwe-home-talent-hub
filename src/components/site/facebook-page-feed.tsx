import { Facebook, ExternalLink } from "lucide-react";
import { SectionHeading } from "./section-heading";

const FACEBOOK_PAGE_URL = "https://www.facebook.com/profile.php?id=61597445427932";
const FACEBOOK_PLUGIN_URL = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(FACEBOOK_PAGE_URL)}&tabs=timeline&width=500&height=640&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true`;

export function FacebookPageFeed() {
  return (
    <section className="border-y border-border bg-card py-12 md:py-16" aria-labelledby="facebook-feed-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-8 md:grid-cols-[1fr_ minmax(0,500px)] md:items-center">
          <div>
            <SectionHeading eyebrow="Follow our community" title="HomeStaff on Facebook" description="Keep up with new opportunities, household services, community updates and announcements from HomeStaff Zimbabwe." />
            <a href={FACEBOOK_PAGE_URL} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">
              <Facebook className="size-4" /> Visit our Facebook page <ExternalLink className="size-4" />
            </a>
          </div>
          <div className="mx-auto w-full max-w-[500px] overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
            <iframe
              title="HomeStaff Zimbabwe Facebook posts"
              src={FACEBOOK_PLUGIN_URL}
              width="500"
              height="640"
              loading="lazy"
              scrolling="no"
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              className="block h-[640px] w-full border-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
