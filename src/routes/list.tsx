import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { PageHeader, meta } from "@/components/site/page";
import { Field, inputClass, FormError } from "@/components/site/forms";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ClipboardList } from "lucide-react";
import { submitServiceListing } from "@/lib/service-listings.functions";

export const Route = createFileRoute("/list")({
  head: () => meta("Create a listing | HomeStaff Zimbabwe", "Submit a property, accommodation, marketplace or home-service listing for review."),
  component: ListingIntake,
});

const types = [
  { value: "property", label: "Property for sale or rent" },
  { value: "accommodation", label: "Hotel, lodge or guesthouse" },
  { value: "marketplace", label: "Item for sale" },
  { value: "home-service", label: "Home service" },
];

function ListingIntake() {
  const submit = useServerFn(submitServiceListing);
  const [preview, setPreview] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    void import("@/integrations/supabase/client").then(({ supabase }) => supabase.auth.getUser()).then(({ data }) => {
      if (active) { setSignedIn(!!data.user); setAuthReady(true); }
    }).catch(() => { if (active) setAuthReady(true); });
    return () => { active = false; };
  }, []);
  const [kind, setKind] = useState("property");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [contact, setContact] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoError, setPhotoError] = useState("");
  const [photoInputKey, setPhotoInputKey] = useState(0);
  const [categoryDetail, setCategoryDetail] = useState("");
  const [customItemCategory, setCustomItemCategory] = useState("");
  const [roomType, setRoomType] = useState("standard");
  const [maxGuests, setMaxGuests] = useState("2");
  const [amenities, setAmenities] = useState("");
  const [checkInTime, setCheckInTime] = useState("14:00");
  const [checkOutTime, setCheckOutTime] = useState("10:00");
  const [propertyAction, setPropertyAction] = useState("rent");
  const [advertiserType, setAdvertiserType] = useState("owner");
  const [landSize, setLandSize] = useState("");
  const [furnished, setFurnished] = useState("not specified");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [condition, setCondition] = useState("used");
  const [serviceArea, setServiceArea] = useState("");
  const [servicePin, setServicePin] = useState<{latitude:number;longitude:number}|null>(null);
  const [servicePinStatus, setServicePinStatus] = useState("");
  function captureServicePin() {
    setServicePinStatus("Requesting location permission...");
    if (!navigator.geolocation) { setServicePinStatus("Location is not supported by this browser."); return; }
    navigator.geolocation.getCurrentPosition((position) => { setServicePin({ latitude: Number(position.coords.latitude.toFixed(5)), longitude: Number(position.coords.longitude.toFixed(5)) }); setServicePinStatus("Approximate service-area pin captured. Your exact residential address is not displayed."); }, () => setServicePinStatus("Location was not shared. You can still list your service areas by town or suburb."), { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  }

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

  function prepare(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (photoError) return;
    setSubmitError(null);
    setPreview(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function sendListing() {
    setSubmitting(true);
    setSubmitError(null);
    const [city = "", suburb = ""] = location.split(",").map((part) => part.trim());
    const details: Record<string, unknown> = {}
    if (kind === "property") {
      details["property_type"] = categoryDetail;
      details["transaction_type"] = propertyAction;
      details["advertiser_type"] = advertiserType;
      details["land_size"] = landSize || null;
      details["furnished"] = furnished;
      details["bedrooms"] = bedrooms ? Number(bedrooms) : null;
      details["bathrooms"] = bathrooms ? Number(bathrooms) : null;
    } else if (kind === "accommodation") {
      details["accommodation_type"] = categoryDetail;
      details["room_type"] = roomType;
      details["max_guests"] = Number(maxGuests);
      details["amenities"] = amenities.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 20);
      details["check_in_time"] = checkInTime;
      details["check_out_time"] = checkOutTime;
    } else if (kind === "marketplace") {
      details["marketplace_category"] = categoryDetail === "Other" ? customItemCategory.trim() : categoryDetail;
      details["marketplace_category_group"] = categoryDetail === "Other" ? "Other" : categoryDetail;
      details["condition"] = condition;
    } else {
      details["service_type"] = categoryDetail;
      details["areas_served"] = serviceArea;
      if (servicePin) { details["service_latitude"] = servicePin.latitude; details["service_longitude"] = servicePin.longitude; }
    }
    const formData = new FormData();
    formData.set("listing_type", kind === "home-service" ? "home_service" : kind);
    formData.set("title", title);
    formData.set("city", city);
    formData.set("suburb", suburb);
    formData.set("price_label", price);
    formData.set("description", description);
    formData.set("contact_phone", contact);
    formData.set("details", JSON.stringify(details));
    photos.forEach((photo) => formData.append("photos", photo));
    try {
      const result = await submit({ data: formData });
      setSubmittedId(result.id);
      setPreview(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Could not submit your listing. Please try again.");
    } finally {
      setSubmitting(false);
    }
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
    setCustomItemCategory("");
    setRoomType("standard");
    setMaxGuests("2");
    setAmenities("");
    setCheckInTime("14:00");
    setCheckOutTime("10:00");
    setPropertyAction("rent");
    setAdvertiserType("owner");
    setLandSize("");
    setFurnished("not specified");
    setBedrooms("");
    setBathrooms("");
    setCondition("used");
    setServiceArea("");
    setServicePin(null);
    setServicePinStatus("");
    setPreview(false);
    setSubmittedId(null);
    setSubmitError(null);
  }

  return (
    <>
      <PageHeader eyebrow="For property owners, hotels, sellers and providers" title="Create your HomeStaff listing">
        Submit what you want to advertise. Your listing will be saved to your account and reviewed by HomeStaff before it appears publicly.
      </PageHeader>
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {!authReady ? <p className="text-sm text-muted-foreground">Checking your account...</p> : !signedIn ? (
          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="text-xl font-extrabold text-navy">Sign in to create a listing</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in or create a free HomeStaff account first. Your listings will be linked to your account so you can manage them later.</p>
            <Button asChild className="mt-5"><Link to="/auth" search={{ next: "list" }}>Sign in or create account</Link></Button>
          </section>
        ) : submittedId ? (
          <section className="rounded-2xl border border-border bg-card p-6">
            <CheckCircle2 className="size-10 text-primary" />
            <h2 className="mt-4 text-2xl font-extrabold text-navy">Listing submitted successfully</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Your listing is saved and is now waiting for HomeStaff admin review. It will appear publicly only after approval.</p>
            <p className="mt-4 rounded-lg bg-surface-muted p-3 text-xs text-muted-foreground">Reference: {submittedId}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button onClick={startAnother}>Create another listing</Button>
              <Button asChild variant="outline"><Link to="/my-listings">View my listings</Link></Button>
            </div>
          </section>
        ) : preview ? (
          <section className="rounded-2xl border border-border bg-card p-6">
            <ClipboardList className="size-9 text-primary" />
            <h2 className="mt-4 text-2xl font-extrabold text-navy">Review your listing</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Check these details before submitting. HomeStaff will review your listing before it becomes public.</p>
            <dl className="mt-6 grid gap-3 rounded-xl bg-surface-muted p-4 text-sm">
              <div><dt className="font-bold text-navy">Listing type</dt><dd>{types.find((t) => t.value === kind)?.label}</dd></div>
              <div><dt className="font-bold text-navy">Title</dt><dd>{title}</dd></div>
              <div><dt className="font-bold text-navy">Location</dt><dd>{location}</dd></div>
              <div><dt className="font-bold text-navy">Price / rate</dt><dd>{price || "Not specified"}</dd></div>
              {kind === "property" && <><div><dt className="font-bold text-navy">Advert type</dt><dd>{propertyAction === "sale" ? "For sale" : propertyAction === "rent" ? "For rent" : "For lease"}</dd></div><div><dt className="font-bold text-navy">Property type</dt><dd>{categoryDetail}</dd></div><div><dt className="font-bold text-navy">Bedrooms / bathrooms</dt><dd>{bedrooms || "Not specified"} / {bathrooms || "Not specified"}</dd></div><div><dt className="font-bold text-navy">Advertiser</dt><dd>{advertiserType.replaceAll("_", " ")}</dd></div><div><dt className="font-bold text-navy">Land / floor size</dt><dd>{landSize || "Not specified"}</dd></div><div><dt className="font-bold text-navy">Furnishing</dt><dd>{furnished}</dd></div></>}
              {kind === "accommodation" && <><div><dt className="font-bold text-navy">Accommodation type</dt><dd>{categoryDetail}</dd></div><div><dt className="font-bold text-navy">Room type / guests</dt><dd>{roomType.replaceAll("_", " ")} · Up to {maxGuests} guests</dd></div><div><dt className="font-bold text-navy">Amenities</dt><dd>{amenities || "Not specified"}</dd></div><div><dt className="font-bold text-navy">Check-in / check-out</dt><dd>{checkInTime} / {checkOutTime}</dd></div></> }
              {kind === "marketplace" && <><div><dt className="font-bold text-navy">Item category</dt><dd>{categoryDetail === "Other" ? `Other – ${customItemCategory}` : categoryDetail}</dd></div><div><dt className="font-bold text-navy">Condition</dt><dd>{condition}</dd></div></>}
              {kind === "home-service" && <><div><dt className="font-bold text-navy">Service type</dt><dd>{categoryDetail}</dd></div><div><dt className="font-bold text-navy">Areas served</dt><dd>{serviceArea}</dd></div></>}
              <div><dt className="font-bold text-navy">Description</dt><dd className="whitespace-pre-wrap">{description}</dd></div>
              <div><dt className="font-bold text-navy">Contact number</dt><dd>{contact}</dd></div>
              <div><dt className="font-bold text-navy">Photos</dt><dd>{photos.length} selected{photos.length > 0 ? ` — ${photos.map((photo) => photo.name).join(", ")}` : ""}</dd></div>
            </dl>
            <FormError error={submitError} />
            <div className="mt-5 flex flex-wrap gap-3">
              <Button onClick={() => setPreview(false)} variant="outline" disabled={submitting}>Edit listing</Button>
              <Button onClick={() => void sendListing()} disabled={submitting}>{submitting ? "Submitting..." : "Submit for approval"}</Button>
            </div>
          </section>
        ) : (
          <form onSubmit={prepare} className="space-y-6 rounded-2xl border border-border bg-card p-5 sm:p-7">
            <div className="flex items-center gap-2 text-primary"><ClipboardList className="size-5" /><p className="text-sm font-bold">Listing details</p></div>
            <Field label="What would you like to list?">
              <select className={inputClass} value={kind} onChange={(e) => { setKind(e.target.value); setCategoryDetail(""); }}>
                {types.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
              </select>
            </Field>
            {kind === "property" && <div className="space-y-4 rounded-2xl border border-primary/15 bg-primary/5 p-4"><div className="grid gap-3 sm:grid-cols-2"><Field label="I want to"><select className={inputClass} value={propertyAction} onChange={(e) => setPropertyAction(e.target.value)}><option value="sale">Sell property</option><option value="rent">Rent out property</option><option value="lease">Lease property</option></select></Field><Field label="I am a"><select className={inputClass} value={advertiserType} onChange={(e) => setAdvertiserType(e.target.value)}><option value="owner">Property owner</option><option value="estate_agent">Estate agent</option><option value="letting_agent">Letting agent</option><option value="developer">Property developer</option><option value="authorised_representative">Authorised representative</option></select></Field></div><Field label="Property type"><select className={inputClass} required value={categoryDetail} onChange={(e) => setCategoryDetail(e.target.value)}><option value="">Choose type</option><option>House</option><option>Flat / apartment</option><option>Cottage</option><option>Room</option><option>Residential stand / land</option><option>Commercial building</option><option>Office</option><option>Shop</option><option>Warehouse</option><option>Farm / agricultural land</option><option>Lodge / guest house</option><option>Industrial property</option></select></Field><div className="grid grid-cols-2 gap-3"><Field label="Bedrooms"><input className={inputClass} type="number" min="0" max="100" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} /></Field><Field label="Bathrooms"><input className={inputClass} type="number" min="0" max="100" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} /></Field></div><div className="grid gap-3 sm:grid-cols-2"><Field label="Land / floor size"><input className={inputClass} maxLength={80} value={landSize} onChange={(e) => setLandSize(e.target.value)} placeholder="e.g. 450 m² or 2 hectares" /></Field><Field label="Furnishing"><select className={inputClass} value={furnished} onChange={(e) => setFurnished(e.target.value)}><option value="not specified">Not specified</option><option value="furnished">Furnished</option><option value="part furnished">Part furnished</option><option value="unfurnished">Unfurnished</option></select></Field></div></div>}
            {kind === "accommodation" && <div className="space-y-4 rounded-2xl border border-primary/15 bg-primary/5 p-4"><Field label="Accommodation type"><select className={inputClass} required value={categoryDetail} onChange={(e) => setCategoryDetail(e.target.value)}><option value="">Choose type</option><option>Hotel</option><option>Lodge</option><option>Guesthouse</option><option>Bed and breakfast</option><option>Self-catering</option><option>Holiday home</option><option>Camping / caravan site</option><option>Backpacker / hostel</option></select></Field><div className="grid gap-3 sm:grid-cols-2"><Field label="Room / unit type"><select className={inputClass} value={roomType} onChange={(e) => setRoomType(e.target.value)}><option value="standard">Standard room</option><option value="single">Single room</option><option value="double">Double room</option><option value="twin">Twin room</option><option value="family">Family room</option><option value="suite">Suite</option><option value="entire_property">Entire property</option><option value="camp_site">Camp site</option></select></Field><Field label="Maximum guests"><input className={inputClass} type="number" min="1" max="50" required value={maxGuests} onChange={(e) => setMaxGuests(e.target.value)} /></Field></div><Field label="Amenities (comma-separated)" hint="e.g. Wi-Fi, swimming pool, secure parking, breakfast, air conditioning"><input className={inputClass} maxLength={500} value={amenities} onChange={(e) => setAmenities(e.target.value)} placeholder="Wi-Fi, secure parking, swimming pool"/></Field><div className="grid grid-cols-2 gap-3"><Field label="Check-in time"><input className={inputClass} type="time" value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)} /></Field><Field label="Check-out time"><input className={inputClass} type="time" value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)} /></Field></div></div>}
            {kind === "marketplace" && <><Field label="Item category"><select className={inputClass} required value={categoryDetail} onChange={(e) => { setCategoryDetail(e.target.value); setCustomItemCategory(""); }}><option value="">Choose category</option><option>Furniture</option><option>Appliances</option><option>Electronics</option><option>Clothing</option><option>Household goods</option><option>Other</option></select></Field>{categoryDetail === "Other" && <Field label="What are you selling?" hint="Enter the category or item type so buyers can understand what it is."><input className={inputClass} required minLength={2} maxLength={80} value={customItemCategory} onChange={(e) => setCustomItemCategory(e.target.value)} placeholder="e.g. Car parts, farm produce, musical instruments" /></Field>}<Field label="Item condition"><select className={inputClass} value={condition} onChange={(e) => setCondition(e.target.value)}><option value="new">New</option><option value="like-new">Like new</option><option value="used">Used</option><option value="for-parts">For parts / repair</option></select></Field></>}
            {kind === "home-service" && <><Field label="Service type"><select className={inputClass} required value={categoryDetail} onChange={(e) => setCategoryDetail(e.target.value)}><option value="">Choose service</option><option>Cleaning</option><option>Laundry</option><option>Gardening</option><option>Builders and building contractors</option><option>Bricklayers</option><option>Architects</option><option>Quantity surveyors</option><option>Civil and structural engineers</option><option>Carpenters</option><option>Roofers</option><option>Plumbers</option><option>Electricians</option><option>Painters</option><option>Tilers</option><option>Plasterers and ceiling installers</option><option>Welders and metal fabricators</option><option>Hardware stores and building suppliers</option><option>Cement, bricks and roofing suppliers</option><option>Paint and tile shops</option><option>Solar installers</option><option>Borehole drilling</option><option>Fencing and gates</option><option>Security systems</option><option>Appliance repair</option><option>Repairs and maintenance</option><option>Other</option></select></Field><Field label="Areas served"><input className={inputClass} required value={serviceArea} onChange={(e) => setServiceArea(e.target.value)} placeholder="e.g. Chitungwiza, Waterfalls, Harare" /></Field><div className="rounded-xl border border-border bg-surface-muted p-4"><p className="text-sm font-bold text-navy">Add an optional nearby-search pin</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Share an approximate business or service-area location so nearby customers can find you. Do not use a private home address unless you intend it to be public.</p><div className="mt-3 flex flex-wrap items-center gap-3"><Button type="button" variant="outline" onClick={captureServicePin}>Use this device location</Button>{servicePin&&<span className="text-xs font-semibold text-primary">Location pin added</span>}</div>{servicePinStatus&&<p role="status" className="mt-2 text-xs text-muted-foreground">{servicePinStatus}</p>}</div></>}
            <Field label="Listing title"><input className={inputClass} required minLength={5} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. 3-bedroom house in Chitungwiza" /></Field>
            <Field label="City and suburb" hint="Enter the city first. You can add a suburb after a comma."><input className={inputClass} required maxLength={160} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Harare, Avondale" /></Field>
            <Field label="Price or rate" hint="Enter the amount and currency, or write negotiable."><input className={inputClass} maxLength={80} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. USD 450 per month" /></Field>
            <Field label="Description"><textarea className={inputClass} required minLength={20} maxLength={5000} rows={5} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the property, accommodation, item or service, including important details." /></Field>
            <Field label="Contact phone number"><input className={inputClass} required type="tel" minLength={7} maxLength={30} value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Your contact number" /></Field>
            <Field label="Photos" hint="Optional: choose up to 6 JPG, PNG or WebP photos, maximum 5 MB each. Photos upload securely when you submit.">
              <input key={photoInputKey} className={inputClass} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => selectPhotos(e.target.files)} />
              {photoError && <p role="alert" className="mt-2 text-sm text-destructive">{photoError}</p>}
              {photos.length > 0 && <p className="mt-2 text-sm text-muted-foreground">{photos.length} photo(s) selected</p>}
            </Field>
            <FormError error={submitError} />
            <div className="rounded-xl bg-surface-muted p-4 text-sm leading-6 text-muted-foreground">Listings are reviewed before publication. Do not include passwords, banking PINs or sensitive identity documents in the description.</div>
            <Button type="submit" className="h-12 w-full">Review my listing</Button>
          </form>
        )}
      </main>
    </>
  );
}
