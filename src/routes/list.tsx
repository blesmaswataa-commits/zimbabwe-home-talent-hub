import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, meta } from "@/components/site/page";
import { Field, inputClass } from "@/components/site/forms";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ClipboardList } from "lucide-react";

export const Route = createFileRoute("/list")({
  head: () => meta("Create a listing | HomeStaff Zimbabwe", "Prepare a property, accommodation, marketplace or home-service listing."),
  component: ListingIntake,
});

const types = [
  { value: "property", label: "Property for rent" },
  { value: "accommodation", label: "Hotel, lodge or guesthouse" },
  { value: "marketplace", label: "Item for sale" },
  { value: "home-service", label: "Home service" },
];

function ListingIntake() {
  const [preview, setPreview] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { let active = true; void supabase.auth.getUser().then(({ data }) => { if (active) { setSignedIn(!!data.user); setAuthReady(true); } }); return () => { active = false; }; }, []);
  const [kind, setKind] = useState("property");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [contact, setContact] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoError, setPhotoError] = useState("");
  const [photoInputKey, setPhotoInputKey] = useState(0);

  function selectPhotos(files: FileList | null) {
    const selected = Array.from(files ?? []);
    if (selected.length > 6) {
      setPhotos([]);
      setPhotoError("Choose no more than 6 photos.");
      return;
    }
    const invalid = selected.find((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024);
    if (invalid) {
      setPhotos([]);
      setPhotoError("Use JPG, PNG or WebP photos. Each photo must be 5 MB or smaller.");
      return;
    }
    setPhotos(selected);
    setPhotoError("");
  }
  const [categoryDetail, setCategoryDetail] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [condition, setCondition] = useState("new");
  const [serviceArea, setServiceArea] = useState("");

  function prepare(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (photoError) return;
    setPreview(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startAnother() {
    setKind("property");
    setTitle("");
    setLocation("");
    setPrice("");
    setDescription("");
    setContact("");
    setPhotos([]);
    setPhotoError("");
    setPhotoInputKey((key) => key + 1);
    setCategoryDetail("");
    setBedrooms("");
    setBathrooms("");
    setCondition("new");
    setServiceArea("");
    setPreview(false);
  }

  return (
    <>
      <PageHeader eyebrow="For property owners, hotels, sellers and providers" title="Create your HomeStaff listing">
        Enter the details of what you want to advertise. You can review the information before it is submitted.
      </PageHeader>
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {!authReady ? <p className="text-sm text-muted-foreground">Checking your account...</p> : !signedIn ? (
          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="text-xl font-extrabold text-navy">Sign in to create a listing</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in or create a free HomeStaff account first. This helps keep listings linked to their owner and makes it easier to manage them later.</p>
            <Button asChild className="mt-5"><Link to="/auth" search={{ next: "list" }}>Sign in or create account</Link></Button>
          </section>
        ) : preview ? (
          <section className="rounded-2xl border border-border bg-card p-6">
            <CheckCircle2 className="size-9 text-primary" />
            <h2 className="mt-4 text-2xl font-extrabold text-navy">Listing preview prepared</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">This is a preview only. It has not been submitted, saved or sent to HomeStaff because the listing database and admin review queue are not connected yet.</p>
            <dl className="mt-6 grid gap-3 rounded-xl bg-surface-muted p-4 text-sm">
              <div><dt className="font-bold text-navy">Listing type</dt><dd>{types.find((t) => t.value === kind)?.label}</dd></div>
              <div><dt className="font-bold text-navy">Title</dt><dd>{title}</dd></div>
              <div><dt className="font-bold text-navy">Location</dt><dd>{location}</dd></div>
              <div><dt className="font-bold text-navy">Price / rate</dt><dd>{price || "Not specified"}</dd></div>
              {kind === "property" && <><div><dt className="font-bold text-navy">Bedrooms</dt><dd>{bedrooms || "Not specified"}</dd></div><div><dt className="font-bold text-navy">Bathrooms</dt><dd>{bathrooms || "Not specified"}</dd></div><div><dt className="font-bold text-navy">Property type</dt><dd>{categoryDetail || "Not specified"}</dd></div></>}
              {kind === "accommodation" && <div><dt className="font-bold text-navy">Accommodation type</dt><dd>{categoryDetail || "Not specified"}</dd></div>}
              {kind === "marketplace" && <><div><dt className="font-bold text-navy">Item category</dt><dd>{categoryDetail || "Not specified"}</dd></div><div><dt className="font-bold text-navy">Condition</dt><dd>{condition}</dd></div></>}
              {kind === "home-service" && <><div><dt className="font-bold text-navy">Service type</dt><dd>{categoryDetail || "Not specified"}</dd></div><div><dt className="font-bold text-navy">Areas served</dt><dd>{serviceArea || "Not specified"}</dd></div></>}
              <div><dt className="font-bold text-navy">Description</dt><dd className="whitespace-pre-wrap">{description}</dd></div>
              <div><dt className="font-bold text-navy">Contact number</dt><dd>{contact}</dd></div>
              <div><dt className="font-bold text-navy">Photos selected</dt><dd>{photos.length}{photos.length > 0 ? ` — ${photos.map((photo) => photo.name).join(", ")}` : ""}</dd></div>
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button onClick={() => setPreview(false)} variant="outline">Edit listing</Button>
              <Button onClick={startAnother}>Start another listing</Button>
            </div>
          </section>
        ) : (
          <form onSubmit={prepare} className="space-y-6 rounded-2xl border border-border bg-card p-5 sm:p-7">
            <div className="flex items-center gap-2 text-primary"><ClipboardList className="size-5" /><p className="text-sm font-bold">Listing details</p></div>
            <Field label="What would you like to list?">
              <select className={inputClass} value={kind} onChange={(e) => { setKind(e.target.value); setCategoryDetail(""); }}><option value="property">Property for rent</option><option value="accommodation">Hotel, lodge or guesthouse</option><option value="marketplace">Item for sale</option><option value="home-service">Home service</option></select>
            </Field>
            {kind === "property" && <><Field label="Property type"><select className={inputClass} required value={categoryDetail} onChange={(e) => setCategoryDetail(e.target.value)}><option value="">Choose type</option><option>House</option><option>Flat / apartment</option><option>Cottage</option><option>Room</option><option>Commercial property</option></select></Field><div className="grid grid-cols-2 gap-3"><Field label="Bedrooms"><input className={inputClass} type="number" min="0" max="30" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} /></Field><Field label="Bathrooms"><input className={inputClass} type="number" min="0" max="30" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} /></Field></div></>}
            {kind === "accommodation" && <Field label="Accommodation type"><select className={inputClass} required value={categoryDetail} onChange={(e) => setCategoryDetail(e.target.value)}><option value="">Choose type</option><option>Hotel</option><option>Lodge</option><option>Guesthouse</option><option>Bed and breakfast</option><option>Self-catering</option></select></Field>}
            {kind === "marketplace" && <><Field label="Item category"><select className={inputClass} required value={categoryDetail} onChange={(e) => setCategoryDetail(e.target.value)}><option value="">Choose category</option><option>Furniture</option><option>Appliances</option><option>Electronics</option><option>Clothing</option><option>Household goods</option><option>Other</option></select></Field><Field label="Item condition"><select className={inputClass} value={condition} onChange={(e) => setCondition(e.target.value)}><option value="new">New</option><option value="like-new">Like new</option><option value="used">Used</option><option value="for-parts">For parts / repair</option></select></Field></>}
            {kind === "home-service" && <><Field label="Service type"><select className={inputClass} required value={categoryDetail} onChange={(e) => setCategoryDetail(e.target.value)}><option value="">Choose service</option><option>Cleaning</option><option>Laundry</option><option>Gardening</option><option>Plumbing</option><option>Electrical</option><option>Painting</option><option>Repairs and maintenance</option><option>Other</option></select></Field><Field label="Areas served"><input className={inputClass} required value={serviceArea} onChange={(e) => setServiceArea(e.target.value)} placeholder="e.g. Chitungwiza, Waterfalls, Harare" /></Field></>}
            <Field label="Listing title"><input className={inputClass} required minLength={4} maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. 3-bedroom house in Chitungwiza" /></Field>
            <Field label="City and suburb"><input className={inputClass} required maxLength={100} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Harare, Avondale" /></Field>
            <Field label="Price or rate" hint="Enter the amount and currency, or write negotiable."><input className={inputClass} maxLength={60} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. USD 450 per month" /></Field>
            <Field label="Description"><textarea className={inputClass} required minLength={20} maxLength={2000} rows={5} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the property, accommodation, item or service, including important details." /></Field>
            <Field label="Contact phone number"><input className={inputClass} required type="tel" maxLength={25} value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Your contact number" /></Field>
            <Field label="Photos" hint="Optional: choose up to 6 JPG, PNG or WebP photos, maximum 5 MB each. These are selected on your device only; they are not uploaded or saved yet."><input key={photoInputKey} className={inputClass} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => selectPhotos(e.target.files)} />{photoError && <p role="alert" className="mt-2 text-sm text-destructive">{photoError}</p>}{photos.length > 0 && <p className="mt-2 text-sm text-muted-foreground">{photos.length} photo(s) selected</p>}</Field>
            <div className="rounded-xl bg-surface-muted p-4 text-sm leading-6 text-muted-foreground">HomeStaff will review listings before publication. Do not include passwords, banking PINs or sensitive identity documents in the description.</div>
            <Button type="submit" className="h-12 w-full">Preview my listing</Button>
          </form>
        )}
      </main>
    </>
  );
}
