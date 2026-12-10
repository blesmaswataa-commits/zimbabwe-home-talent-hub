import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import { check, limit, publicClient } from "@/lib/marketplace.server";
import { buildShowcaseServiceListings } from "@/lib/launch-showcase";
import { isLaunchShowcaseActive } from "@/lib/launch-showcase.server";

const listingTypeSchema = z.enum(["property", "accommodation", "marketplace", "home_service"]);
const jsonValueSchema: z.ZodType<Json> = z.lazy(() => z.union([
  z.string(), z.number(), z.boolean(), z.null(),
  z.array(jsonValueSchema), z.record(z.string(), jsonValueSchema),
]));
const jsonObjectSchema = z.record(z.string(), jsonValueSchema);

export const getApprovedServiceListings = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ listingType: listingTypeSchema }).parse(data))
  .handler(async ({ data }) => {
    // This is a server-only read. Use the service-role client so internal owner_id
    // can be used to resolve the public advertiser profile without granting anon
    // access to that internal foreign key. Always constrain results to approved rows.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const result = await supabaseAdmin
      .from("service_listings")
      .select("id,owner_id,listing_type,title,city,suburb,price_label,description,details,photo_paths,created_at,updated_at")
      .eq("listing_type", data.listingType)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(60);
    check(result.error);
    const ownerIds = [...new Set((result.data ?? []).map((listing) => listing.owner_id))];
    const profileResult = ownerIds.length
      ? await supabaseAdmin.from("homestaff_public_profiles").select("user_id,display_name,business_name,business_description,city,suburb,profile_photo_path,business_logo_path,account_types").in("user_id", ownerIds)
      : { data: [], error: null };
    check(profileResult.error);
    const profiles = new Map((profileResult.data ?? []).map((profile) => [profile.user_id, profile]));
    const listingIds = (result.data ?? []).map((listing) => listing.id);
    const promotionResult = listingIds.length
      ? await supabaseAdmin.from("monetization_promotions")
          .select("target_id,ends_at")
          .eq("service_area", data.listingType === "home_service" ? "home_services" : data.listingType)
          .eq("target_type", data.listingType === "marketplace" ? "marketplace_item" : data.listingType)
          .eq("status", "active")
          .gt("ends_at", new Date().toISOString())
          .in("target_id", listingIds)
      : { data: [], error: null };
    check(promotionResult.error);
    const promotedIds = new Set((promotionResult.data ?? []).map((promotion) => promotion.target_id));
    const listings = await Promise.all((result.data ?? []).map(async (listing) => {
      const photoUrls = await Promise.all(listing.photo_paths.map(async (path) => {
        const { data: signed, error } = await supabaseAdmin.storage
          .from("service-listing-media")
          .createSignedUrl(path, 3600);
        if (error || !signed) return null;
        const publicUrl = import.meta.env["VITE_SUPABASE_URL"];
        const signedUrl = new URL(signed.signedUrl);
        return publicUrl ? `${publicUrl}${signedUrl.pathname}${signedUrl.search}` : signed.signedUrl;
      }));
      const profile = profiles.get(listing.owner_id);
      const logoPath = profile?.business_logo_path || profile?.profile_photo_path || null;
      const advertiserImage = logoPath
        ? supabaseAdmin.storage.from("homestaff-profile-media").getPublicUrl(logoPath).data.publicUrl
        : null;
      const { owner_id: _internalOwnerId, ...publicListing } = listing;
      return {
        ...publicListing,
        isPromoted: promotedIds.has(listing.id),
        promotionEndsAt: promotionResult.data?.find((promotion) => promotion.target_id === listing.id)?.ends_at ?? null,
        advertiser: profile ? {
          name: profile.business_name || profile.display_name || "HomeStaff member",
          imageUrl: advertiserImage,
          description: profile.business_description,
        } : { name: "HomeStaff member", imageUrl: null, description: null },
        photoUrls: photoUrls.filter((url): url is string => Boolean(url)),
      };
    }));
    const visibleListings = listings.map((listing) => ({ ...listing, isShowcase: false as const })).sort((a, b) => Number(b.isPromoted) - Number(a.isPromoted) || b.created_at.localeCompare(a.created_at));
    return await isLaunchShowcaseActive() ? [...visibleListings, ...buildShowcaseServiceListings().filter((listing) => listing.listing_type === data.listingType)] : visibleListings;
  });

const listingFields = z.object({
  listing_type: listingTypeSchema,
  title: z.string().trim().min(5).max(120),
  city: z.string().trim().min(2).max(80),
  suburb: z.string().trim().max(80).optional().default(""),
  price_label: z.string().trim().max(80).optional().default(""),
  description: z.string().trim().min(20).max(5000),
  contact_phone: z.string().trim().min(7).max(30),
  details: jsonObjectSchema,
});

function imageFile(file: FormDataEntryValue): File {
  if (!(file instanceof File) || file.size === 0) throw new Error("One of the selected photos is not a valid file.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Each photo must be 5 MB or smaller.");
  return file;
}

export const submitServiceListing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: FormData) => {
    if (!(input instanceof FormData)) throw new Error("Invalid listing form.");
    return input;
  })
  .handler(async ({ data, context }) => {
    const fields = listingFields.parse({
      listing_type: data.get("listing_type"),
      title: data.get("title"),
      city: data.get("city"),
      suburb: data.get("suburb") ?? "",
      price_label: data.get("price_label") ?? "",
      description: data.get("description"),
      contact_phone: data.get("contact_phone"),
      details: JSON.parse(String(data.get("details") ?? "{}")),
    });
    const rawPhotos = data.getAll("photos").filter((entry) => entry instanceof File && entry.size > 0);
    if (rawPhotos.length > 6) throw new Error("Choose no more than 6 photos.");
    const photos = rawPhotos.map(imageFile);
    const details = fields.details;
    const requiredDetail = (key: string) => typeof details[key] === "string" && String(details[key]).trim().length > 0;
    if (fields.listing_type === "property" && (!requiredDetail("property_type") || !["sale", "rent", "lease"].includes(String(details["transaction_type"])))) throw new Error("Choose a property type and whether it is for sale, rent or lease.");
    if (fields.listing_type === "accommodation" && !requiredDetail("accommodation_type")) throw new Error("Choose an accommodation type.");
    if (fields.listing_type === "marketplace" && !requiredDetail("marketplace_category")) throw new Error("Choose an item category.");
    if (fields.listing_type === "home_service" && (!requiredDetail("service_type") || !requiredDetail("areas_served"))) throw new Error("Choose a service type and enter the areas served.");
    const validatedPhotos = await Promise.all(photos.map(async (file) => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
      const png = bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71;
      const webp = new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" && new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP";
      if (!jpeg && !png && !webp) throw new Error("Photos must be genuine JPG, PNG or WebP image files.");
      return { bytes, mime: jpeg ? "image/jpeg" : png ? "image/png" : "image/webp", extension: jpeg ? "jpg" : png ? "png" : "webp" };
    }));

    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    await limit(client, `service-listing:${context.userId}`, 5);
    const listingId = crypto.randomUUID();
    const paths: string[] = [];
    try {
      for (const [index, photo] of validatedPhotos.entries()) {
        const path = `${context.userId}/${listingId}/${index + 1}.${photo.extension}`;
        const uploaded = await client.storage.from("service-listing-media").upload(path, photo.bytes, {
          contentType: photo.mime,
          upsert: false,
        });
        check(uploaded.error);
        paths.push(path);
      }
      const inserted = await client.from("service_listings").insert({
        id: listingId,
        owner_id: context.userId,
        listing_type: fields.listing_type,
        title: fields.title,
        city: fields.city,
        suburb: fields.suburb || null,
        price_label: fields.price_label || null,
        description: fields.description,
        details: fields.details as Json,
        photo_paths: paths,
      }).select("id,status").single();
      check(inserted.error);
      const privateInsert = await client.from("service_listing_private").insert({
        listing_id: listingId,
        owner_id: context.userId,
        contact_phone: fields.contact_phone,
      });
      if (privateInsert.error) {
        await client.from("service_listings").delete().eq("id", listingId);
        check(privateInsert.error);
      }
      return { id: listingId, status: "pending" as const };
    } catch (error) {
      if (paths.length) await client.storage.from("service-listing-media").remove(paths);
      await client.from("service_listings").delete().eq("id", listingId);
      throw error;
    }
  });

export const getMyServiceListings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const result = await context.supabase
      .from("service_listings")
      .select("id,listing_type,title,city,suburb,price_label,description,details,photo_paths,status,admin_note,created_at,updated_at")
      .eq("owner_id", context.userId)
      .order("created_at", { ascending: false });
    check(result.error);
    return result.data ?? [];
  });


export const getAdminServiceListings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Admin access required.");
    const [listings, contacts] = await Promise.all([
      context.supabase.from("service_listings").select("*").order("created_at", { ascending: false }),
      context.supabase.from("service_listing_private").select("*"),
    ]);
    check(listings.error);
    check(contacts.error);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return Promise.all((listings.data ?? []).map(async (listing) => {
      const photoUrls = await Promise.all(listing.photo_paths.map(async (path) => {
        const { data, error } = await supabaseAdmin.storage.from("service-listing-media").createSignedUrl(path, 3600);
        if (error || !data) return null;
        const publicUrl = import.meta.env["VITE_SUPABASE_URL"];
        const signedUrl = new URL(data.signedUrl);
        return publicUrl ? `${publicUrl}${signedUrl.pathname}${signedUrl.search}` : data.signedUrl;
      }));
      const contact = contacts.data?.find((row) => row.listing_id === listing.id);
      return { ...listing, contact_phone: contact?.contact_phone ?? "", photoUrls: photoUrls.filter((url): url is string => Boolean(url)) };
    }));
  });

const moderationInput = z.object({
  listingId: z.string().uuid(),
  status: z.enum(["approved", "rejected", "pending"]),
  note: z.string().max(1000).optional().default(""),
});

export const moderateServiceListing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => moderationInput.parse(data))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Admin access required.");
    const result = await context.supabase.rpc("homestaff_moderate_service_listing", {
      _listing_id: data.listingId,
      _status: data.status,
      _admin_note: data.note || "",
    });
    check(result.error);
    return { ok: true };
  });


export const getServiceListingContact = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ listingId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const listing = await context.supabase
      .from("service_listings")
      .select("id")
      .eq("id", data.listingId)
      .eq("status", "approved")
      .maybeSingle();
    if (listing.error || !listing.data) throw new Error("This listing is not available.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await limit(supabaseAdmin, `service-contact:${context.userId}`, 20);
    const contact = await supabaseAdmin
      .from("service_listing_private")
      .select("contact_phone")
      .eq("listing_id", data.listingId)
      .maybeSingle();
    if (contact.error || !contact.data) throw new Error("Contact details are not available yet.");
    return { phone: contact.data.contact_phone };
  });


const serviceRequestTypeSchema = z.enum([
  "property_viewing",
  "accommodation_booking",
  "service_quote",
  "seller_enquiry",
]);
const createServiceRequestSchema = z.object({
  listingId: z.string().uuid(),
  requestType: serviceRequestTypeSchema,
  message: z.string().trim().min(10).max(3000),
  requestedFor: z.string().datetime().optional(),
  partySize: z.number().int().min(1).max(50).optional(),
  details: jsonObjectSchema.optional().default({}),
});

export const createServiceListingRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => createServiceRequestSchema.parse(input))
  .handler(async ({ data, context }) => {
    const listing = await context.supabase
      .from("service_listings")
      .select("id,owner_id,listing_type,status")
      .eq("id", data.listingId)
      .eq("status", "approved")
      .maybeSingle();
    if (listing.error || !listing.data) throw new Error("This listing is no longer available.");
    const expectedType = {
      property: "property_viewing",
      accommodation: "accommodation_booking",
      home_service: "service_quote",
      marketplace: "seller_enquiry",
    } as const;
    if (expectedType[listing.data.listing_type as keyof typeof expectedType] !== data.requestType) {
      throw new Error("This request type does not match the listing.");
    }
    if (listing.data.owner_id === context.userId) throw new Error("You cannot send an enquiry to your own listing.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await limit(supabaseAdmin, `service-request:${context.userId}`, 15);
    const result = await supabaseAdmin.from("service_listing_requests").insert({
      listing_id: data.listingId,
      requester_id: context.userId,
      owner_id: listing.data.owner_id,
      request_type: data.requestType,
      message: data.message,
      requested_for: data.requestedFor ?? null,
      party_size: data.partySize ?? null,
      details: data.details,
    }).select("id,status").single();
    check(result.error);
    return result.data;
  });

export const getMyServiceListingRequests = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const result = await context.supabase
      .from("service_listing_requests")
      .select("id,listing_id,requester_id,owner_id,request_type,message,requested_for,party_size,details,status,owner_response,created_at,updated_at,service_listings(title,listing_type,city,suburb)")
      .or(`requester_id.eq.${context.userId},owner_id.eq.${context.userId}`)
      .order("created_at", { ascending: false })
      .limit(100);
    check(result.error);
    return result.data ?? [];
  });

const respondServiceRequestSchema = z.object({
  requestId: z.string().uuid(),
  status: z.enum(["accepted", "declined", "completed"]),
  response: z.string().trim().max(2000).optional().default(""),
});

export const respondToServiceListingRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => respondServiceRequestSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const result = await supabaseAdmin
      .from("service_listing_requests")
      .update({ status: data.status, owner_response: data.response || null })
      .eq("id", data.requestId)
      .eq("owner_id", context.userId)
      .eq("status", "pending")
      .select("id,status")
      .maybeSingle();
    check(result.error);
    if (!result.data) throw new Error("This request is no longer pending or you do not own the listing.");
    return result.data;
  });

export const cancelServiceListingRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ requestId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const result = await supabaseAdmin
      .from("service_listing_requests")
      .update({ status: "cancelled" })
      .eq("id", data.requestId)
      .eq("requester_id", context.userId)
      .eq("status", "pending")
      .select("id,status")
      .maybeSingle();
    check(result.error);
    if (!result.data) throw new Error("This request is no longer pending or you did not create it.");
    return result.data;
  });


export const getAdminServiceListingRequests = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Admin access required.");
    const result = await context.supabase
      .from("service_listing_requests")
      .select("id,listing_id,requester_id,owner_id,request_type,message,requested_for,party_size,details,status,owner_response,created_at,updated_at,service_listings(title,listing_type,city,suburb)")
      .order("created_at", { ascending: false })
      .limit(200);
    check(result.error);
    return result.data ?? [];
  });
