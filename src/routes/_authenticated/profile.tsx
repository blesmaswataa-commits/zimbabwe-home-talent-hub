import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, ImagePlus, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, inputClass, FormError } from "@/components/site/forms";
import { meta } from "@/components/site/page";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { getMyWorkerCvStatus, uploadMyWorkerCv } from "@/lib/marketplace.functions";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [...meta("My profile | HomeStaff Zimbabwe", "Manage your public HomeStaff identity and business branding.").meta, { name: "robots", content: "noindex" }] }),
  component: ProfilePage,
});

const roles = [
  ["individual", "Individual"], ["worker", "Worker"], ["employer", "Employer"],
  ["property_owner", "Property owner"], ["estate_agent", "Estate agent"],
  ["letting_agent", "Letting agent"], ["hotel_lodge_guesthouse", "Hotel / lodge / guesthouse"],
  ["business", "Business"], ["home_service_provider", "Home-service provider"],
  ["seller", "Seller"], ["property_manager", "Property manager"],
  ["property_professional", "Property professional"],
] as const;

type Profile = {
  display_name: string; account_types: string[]; business_name: string;
  business_description: string; phone: string; city: string; suburb: string;
  profile_photo_path: string | null; business_logo_path: string | null;
  is_public: boolean;
};

const emptyProfile: Profile = {
  display_name: "", account_types: ["individual"], business_name: "",
  business_description: "", phone: "", city: "", suburb: "",
  profile_photo_path: null, business_logo_path: null, is_public: false,
};

function ProfilePage() {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [userId, setUserId] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [logo, setLogo] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [logoPreview, setLogoPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [workerCvStatus, setWorkerCvStatus] = useState<{hasWorkerProfile:boolean;hasCv:boolean} | null>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvBusy, setCvBusy] = useState(false);
  const cvStatus = useServerFn(getMyWorkerCvStatus);
  const uploadCv = useServerFn(uploadMyWorkerCv);

  useEffect(() => {
    let active = true;
    void (async () => {
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || !auth.user) { if (active) { setError("Please sign in to manage your profile."); setLoading(false); } return; }
      const { data, error: readError } = await supabase.from("homestaff_profiles").select("*").eq("user_id", auth.user.id).maybeSingle();
      if (!active) return;
      if (readError) setError(readError.message);
      else if (data) setProfile({
        display_name: data.display_name, account_types: data.account_types,
        business_name: data.business_name ?? "", business_description: data.business_description ?? "",
        phone: data.phone ?? "", city: data.city ?? "", suburb: data.suburb ?? "",
        profile_photo_path: data.profile_photo_path, business_logo_path: data.business_logo_path,
        is_public: data.is_public ?? false,
      });
      else {
        // Carry the role chosen at signup into the profile editor, so users
        // do not appear to lose their Worker or Employer selection.
        const signupTypes = auth.user.user_metadata?.["account_types"];
        const signupRole = auth.user.user_metadata?.["account_type"];
        const initialRoles = Array.isArray(signupTypes)
          ? signupTypes.filter((value: unknown): value is string => typeof value === "string" && roles.some(([id]) => id === value))
          : signupRole === "worker" || signupRole === "employer" ? [signupRole] : ["individual"];
        const metadataName = auth.user.user_metadata?.["full_name"];
        setProfile(current => ({
          ...current,
          display_name: typeof metadataName === "string" && metadataName.trim()
            ? metadataName.trim()
            : (auth.user.email?.split("@")[0] ?? ""),
          account_types: initialRoles.length ? initialRoles : ["individual"],
        }));
      }
      setUserId(auth.user.id);
      try { const status = await cvStatus(); if (active) setWorkerCvStatus(status); } catch { /* Keep profile editing available if CV status is temporarily unavailable. */ }
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile(current => ({ ...current, [key]: value }));
    setSaved(false);
  }

  async function saveCv() {
    if (!cvFile) { setError("Choose a PDF CV first."); return; }
    if (cvFile.type !== "application/pdf" || cvFile.size > 5 * 1024 * 1024) { setError("Choose a PDF CV no larger than 5 MB."); return; }
    setCvBusy(true); setError(null); setSaved(false);
    try {
      const form = new FormData(); form.set("cv", cvFile);
      await uploadCv({ data: form });
      setCvFile(null);
      setWorkerCvStatus({hasWorkerProfile:true,hasCv:true});
      setSaved(true);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not upload your CV."); }
    finally { setCvBusy(false); }
  }

  function selectImage(file: File | undefined, kind: "photo" | "logo") {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Choose a JPG, PNG or WebP image no larger than 5 MB."); return;
    }
    setError(null);
    const url = URL.createObjectURL(file);
    if (kind === "photo") { setPhoto(file); setPhotoPreview(url); }
    else { setLogo(file); setLogoPreview(url); }
  }

  async function upload(file: File | null, kind: "profile" | "business-logo") {
    if (!file) return kind === "profile" ? profile.profile_photo_path : profile.business_logo_path;
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${userId}/${kind}.${ext}`;
    const result = await supabase.storage.from("homestaff-profile-media").upload(path, file, { upsert: true, contentType: file.type });
    if (result.error) throw result.error;
    return path;
  }

  async function save(event: FormEvent) {
    event.preventDefault(); setSaving(true); setError(null); setSaved(false);
    try {
      const [profilePath, logoPath] = await Promise.all([upload(photo, "profile"), upload(logo, "business-logo")]);
      const result = await supabase.from("homestaff_profiles").upsert({
        user_id: userId, display_name: profile.display_name.trim(),
        account_types: profile.account_types.length ? profile.account_types : ["individual"],
        business_name: profile.business_name.trim() || null,
        business_description: profile.business_description.trim() || null,
        phone: profile.phone.trim() || null, city: profile.city.trim() || null,
        suburb: profile.suburb.trim() || null, profile_photo_path: profilePath,
        business_logo_path: logoPath, is_public: profile.is_public,
      }, { onConflict: "user_id" });
      if (result.error) throw result.error;
      setProfile(current => ({ ...current, profile_photo_path: profilePath, business_logo_path: logoPath }));
      setPhoto(null); setLogo(null); setSaved(true);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save your profile."); }
    finally { setSaving(false); }
  }

  async function privateImage(path: string | null) {
    if (!path) return "";
    const result = await supabase.storage.from("homestaff-profile-media").createSignedUrl(path, 3600);
    if (result.error || !result.data) return "";
    return result.data.signedUrl;
  }

  const [storedPhotoUrl, setStoredPhotoUrl] = useState("");
  const [storedLogoUrl, setStoredLogoUrl] = useState("");
  useEffect(() => {
    let active = true;
    void Promise.all([privateImage(profile.profile_photo_path), privateImage(profile.business_logo_path)]).then(([p,l]) => {
      if (active) { setStoredPhotoUrl(p); setStoredLogoUrl(l); }
    });
    return () => { active = false; };
  }, [profile.profile_photo_path, profile.business_logo_path]);

  if (loading) return <main className="mx-auto max-w-3xl px-4 py-12 text-sm text-muted-foreground">Loading your profile...</main>;
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 md:py-14">
      <div className="flex flex-wrap items-center gap-4"><Link to="/account" className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="size-4" /> My account</Link><Link to="/history" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">My activity & projects</Link></div>
      <div className="mt-5 flex items-center gap-3"><UserRound className="size-8 text-primary" /><div><h1 className="text-3xl font-extrabold text-navy">My HomeStaff profile</h1><p className="mt-1 text-sm text-muted-foreground">One account for work, property, accommodation, products and services.</p></div></div>
      <form onSubmit={save} className="mt-7 space-y-6 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-7">
        <section><h2 className="font-bold text-navy">Account types</h2><p className="mt-1 text-xs text-muted-foreground">Select every role that describes you. These labels do not restrict which services you can use.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">{roles.map(([value,label]) => <label key={value} className="flex items-center gap-2 rounded-xl border border-border bg-background p-3.5 text-sm transition-colors hover:border-primary/40 hover:bg-primary/5"><input type="checkbox" checked={profile.account_types.includes(value)} onChange={e => update("account_types", e.target.checked ? [...profile.account_types, value] : profile.account_types.filter(v => v !== value))} />{label}</label>)}</div>
        </section>
        <section className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
          <label className="flex items-start gap-3 text-sm font-semibold text-navy">
            <input type="checkbox" checked={profile.is_public} onChange={e => update("is_public", e.target.checked)} className="mt-0.5" />
            <span>Publish my HomeStaff profile
              <span className="mt-1 block text-xs font-normal leading-5 text-muted-foreground">When enabled, your display name, account types, business details, city, suburb and profile images may appear in the public HomeStaff profile directory. Your phone number is never included. This is off by default; you can change it at any time.</span>
            </span>
          </label>
        </section>
        <Field label="Display name"><input className={inputClass} required maxLength={120} value={profile.display_name} onChange={e => update("display_name",e.target.value)} placeholder="Your name or public display name" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Business name (optional)"><input className={inputClass} maxLength={160} value={profile.business_name} onChange={e => update("business_name",e.target.value)} /></Field>
          <Field label="Public contact phone (kept private)"><input className={inputClass} type="tel" maxLength={40} value={profile.phone} onChange={e => update("phone",e.target.value)} placeholder="Only used in your account" /></Field>
          <Field label="City"><input className={inputClass} maxLength={100} value={profile.city} onChange={e => update("city",e.target.value)} /></Field>
          <Field label="Suburb"><input className={inputClass} maxLength={100} value={profile.suburb} onChange={e => update("suburb",e.target.value)} /></Field>
        </div>
        {profile.account_types.includes("worker") && <section className="rounded-2xl border border-border bg-surface-muted/60 p-4"><h2 className="font-bold text-navy">Worker CV</h2><p className="mt-1 text-sm text-muted-foreground">A CV is required before your worker profile can be approved, but it does not stop you creating an account or using other HomeStaff services. Your CV is private and is not shown on your public profile. PDF only, up to 5 MB.</p>{workerCvStatus?.hasWorkerProfile ? <><p className={`mt-3 text-sm font-semibold ${workerCvStatus.hasCv ? "text-primary" : "text-amber-700"}`}>{workerCvStatus.hasCv ? "CV uploaded" : "CV not uploaded — required for worker approval"}</p><div className="mt-3 flex flex-wrap items-center gap-3"><input type="file" accept="application/pdf,.pdf" className="min-w-0 text-xs" onChange={e => setCvFile(e.target.files?.[0] ?? null)} /><Button type="button" variant="outline" disabled={!cvFile || cvBusy} onClick={() => void saveCv()}>{cvBusy ? "Uploading CV..." : workerCvStatus.hasCv ? "Replace CV" : "Upload CV"}</Button></div></> : workerCvStatus?.hasWorkerProfile === false ? <p className="mt-3 text-sm text-muted-foreground">Complete your worker registration first. You can return here to upload your CV afterwards.</p> : <p className="mt-3 text-sm text-muted-foreground">Checking your worker registration...</p>}</section>}
        <Field label="About you or your business"><textarea className={inputClass} rows={4} maxLength={1200} value={profile.business_description} onChange={e => update("business_description",e.target.value)} placeholder="Briefly describe your services or business" /></Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Profile photo (optional)"><div className="flex items-center gap-3">{(photoPreview || storedPhotoUrl) ? <img src={photoPreview || storedPhotoUrl} alt="Profile preview" className="size-16 rounded-full object-cover" /> : <div className="grid size-16 place-items-center rounded-full bg-surface-muted"><ImagePlus /></div>}<input className="min-w-0 text-xs" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => selectImage(e.target.files?.[0],"photo")} /></div></Field>
          <Field label="Business logo (optional)"><div className="flex items-center gap-3">{(logoPreview || storedLogoUrl) ? <img src={logoPreview || storedLogoUrl} alt="Business logo preview" className="size-16 rounded-xl border border-border object-contain" /> : <div className="grid size-16 place-items-center rounded-xl bg-surface-muted"><ImagePlus /></div>}<input className="min-w-0 text-xs" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => selectImage(e.target.files?.[0],"logo")} /></div></Field>
        </div>
        <p className="text-xs leading-5 text-muted-foreground">Your profile details are only shown in the public profile directory when you enable “Publish my HomeStaff profile”. Your phone number is never displayed publicly. Images must be JPG, PNG or WebP, up to 5 MB.</p>
        <FormError error={error} />
        {saved && <p role="status" className="flex items-center gap-2 text-sm font-semibold text-primary"><CheckCircle2 className="size-4" />Profile saved successfully.</p>}
        <Button type="submit" disabled={saving || !userId || !profile.display_name.trim()} className="h-12 w-full">{saving ? "Saving profile..." : "Save profile"}</Button>
      </form>
    </main>
  );
}
