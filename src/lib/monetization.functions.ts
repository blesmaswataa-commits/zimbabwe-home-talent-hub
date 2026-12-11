import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { check, limit } from "@/lib/marketplace.server";

const orderSchema = z.object({
  productCode: z.string().regex(/^[a-z][a-z0-9_]{1,63}$/),
  targetType: z.enum(["worker","vacancy","property","accommodation","marketplace_item","home_service"]).optional(),
  targetId: z.string().uuid().optional(),
});
const referenceSchema = z.object({
  orderId: z.string().uuid(),
  paymentReference: z.string().trim().min(3).max(160),
  customerNote: z.string().trim().max(1000).optional().default(""),
});

export const getMonetizationProducts = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const result = await supabaseAdmin.from("monetization_products")
    .select("id,product_code,service_area,name,description,price,currency,duration_days,product_kind,listing_limit")
    .eq("is_active", true).order("display_order");
  check(result.error);
  return result.data ?? [];
});

export const createMonetizationOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => orderSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await limit(supabaseAdmin, `monetization-order:${context.userId}`, 10);
    const product = await supabaseAdmin.from("monetization_products")
      .select("id,product_code,service_area,name,price,currency,product_kind,is_active")
      .eq("product_code", data.productCode).eq("is_active", true).maybeSingle();
    if (product.error || !product.data) throw new Error("This offer is not available.");
    const p = product.data;
    if (p.product_kind === "promotion") {
      if (!data.targetType || !data.targetId) throw new Error("Select the listing you want to promote.");
      let ownerId: string | null = null;
      let valid = false;
      if (data.targetType === "worker" && p.service_area === "recruitment") {
        const row = await supabaseAdmin.from("workers").select("auth_user_id,status").eq("id",data.targetId).maybeSingle();
        ownerId = row.data?.auth_user_id ?? null; valid = row.data?.status === "approved";
      } else if (data.targetType === "vacancy" && p.service_area === "recruitment") {
        const row = await supabaseAdmin.from("job_posts").select("employer_id,status").eq("id",data.targetId).maybeSingle();
        ownerId = row.data?.employer_id ?? null; valid = row.data?.status === "approved";
      } else if (["property","accommodation","marketplace_item","home_service"].includes(data.targetType) && ["property","accommodation","marketplace","home_services"].includes(p.service_area)) {
        const expected = ({property:"property",accommodation:"accommodation",marketplace_item:"marketplace",home_service:"home_service"} as const)[data.targetType as "property"|"accommodation"|"marketplace_item"|"home_service"];
        const row = await supabaseAdmin.from("service_listings").select("owner_id,status,listing_type").eq("id",data.targetId).maybeSingle();
        ownerId = row.data?.owner_id ?? null;
        valid = row.data?.status === "approved" && row.data?.listing_type === expected && (
          (p.service_area === "property" && expected === "property") ||
          (p.service_area === "accommodation" && expected === "accommodation") ||
          (p.service_area === "marketplace" && expected === "marketplace") ||
          (p.service_area === "home_services" && expected === "home_service")
        );
      }
      if (!valid || ownerId !== context.userId) throw new Error("Choose an approved listing that belongs to your account.");
    } else if (data.targetId || data.targetType) {
      throw new Error("Business subscriptions do not require a listing selection.");
    }
    const inserted = await supabaseAdmin.from("monetization_orders").insert({
      user_id: context.userId, product_id: p.id, product_code: p.product_code,
      product_name: p.name, service_area: p.service_area,
      target_type: data.targetType ?? null, target_id: data.targetId ?? null,
      amount: p.price, currency: p.currency, payment_method: "manual", payment_status: "pending",
    }).select("id,product_name,amount,currency,payment_status").single();
    if (inserted.error || !inserted.data) throw new Error("Could not create the payment order.");
    return inserted.data;
  });

export const submitMonetizationPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => referenceSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await limit(supabaseAdmin, `monetization-payment:${context.userId}`, 10);
    const updated = await supabaseAdmin.from("monetization_orders")
      .update({ payment_reference: data.paymentReference, customer_note: data.customerNote, payment_status: "submitted" })
      .eq("id", data.orderId).eq("user_id", context.userId).eq("payment_status","pending")
      .select("id,payment_status").maybeSingle();
    check(updated.error);
    if (!updated.data) throw new Error("Order not found or payment details have already been submitted.");
    return updated.data;
  });

export const getMyMonetizationOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const result = await context.supabase.from("monetization_orders")
      .select("id,product_name,service_area,amount,currency,payment_status,payment_reference,admin_note,created_at")
      .eq("user_id",context.userId).order("created_at",{ascending:false}).limit(50);
    check(result.error);
    return result.data ?? [];
  });

export const getAdminMonetizationOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role",{_user_id:context.userId,_role:"admin"});
    if(role.error || !role.data) throw new Error("Admin access required.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [orders,promotions,subscriptions,products] = await Promise.all([
      supabaseAdmin.from("monetization_orders").select("*").order("created_at",{ascending:false}).limit(300),
      supabaseAdmin.from("monetization_promotions").select("*").order("created_at",{ascending:false}).limit(300),
      supabaseAdmin.from("business_subscriptions").select("*").order("created_at",{ascending:false}).limit(200),
      supabaseAdmin.from("monetization_products").select("*").order("display_order"),
    ]);
    [orders,promotions,subscriptions,products].forEach(r=>check(r.error));
    return {orders:orders.data??[],promotions:promotions.data??[],subscriptions:subscriptions.data??[],products:products.data??[]};
  });

const reviewSchema=z.object({orderId:z.string().uuid(),decision:z.enum(["paid","rejected"]),adminNote:z.string().trim().max(1000).optional().default("")});
export const reviewMonetizationOrder=createServerFn({method:"POST"})
  .middleware([requireSupabaseAuth])
  .inputValidator((input:unknown)=>reviewSchema.parse(input))
  .handler(async({data,context})=>{
    // The database function locks the order and performs payment review plus
    // service activation in one transaction. It independently verifies admin role.
    const result=await context.supabase.rpc("homestaff_admin_review_monetization_order",{
      _order_id:data.orderId,
      _decision:data.decision,
      _admin_note:data.adminNote,
    });
    check(result.error);
    return {ok:true};
  });

export const getMyPromotionTargets=createServerFn({method:"GET"})
  .middleware([requireSupabaseAuth])
  .handler(async({context})=>{
    const {supabaseAdmin}=await import("@/integrations/supabase/client.server");
    const [workers,jobs,listings]=await Promise.all([
      supabaseAdmin.from("workers").select("id,name,city,status").eq("auth_user_id",context.userId).eq("status","approved"),
      supabaseAdmin.from("job_posts").select("id,title,city,status").eq("employer_id",context.userId).eq("status","approved"),
      supabaseAdmin.from("service_listings").select("id,title,city,listing_type,status").eq("owner_id",context.userId).eq("status","approved")
    ]);
    [workers,jobs,listings].forEach(r=>check(r.error));
    return [
      ...(workers.data??[]).map(x=>({id:x.id,label:`Worker profile: ${x.name} — ${x.city}`,targetType:"worker" as const,serviceArea:"recruitment"})),
      ...(jobs.data??[]).map(x=>({id:x.id,label:`Vacancy: ${x.title} — ${x.city}`,targetType:"vacancy" as const,serviceArea:"recruitment"})),
      ...(listings.data??[]).map(x=>({id:x.id,label:`${x.listing_type}: ${x.title} — ${x.city}`,targetType:({property:"property",accommodation:"accommodation",marketplace:"marketplace_item",home_service:"home_service"} as const)[x.listing_type as "property"|"accommodation"|"marketplace"|"home_service"],serviceArea:x.listing_type==="property"?"property":x.listing_type==="accommodation"?"accommodation":x.listing_type==="marketplace"?"marketplace":"home_services"}))
    ];
  });

const productUpdateSchema=z.object({productId:z.string().uuid(),price:z.number().min(0.5).max(5000),isActive:z.boolean()});
export const updateMonetizationProduct=createServerFn({method:"POST"})
  .middleware([requireSupabaseAuth])
  .inputValidator((input:unknown)=>productUpdateSchema.parse(input))
  .handler(async({data,context})=>{
    const role=await context.supabase.rpc("has_role",{_user_id:context.userId,_role:"admin"});
    if(role.error||!role.data) throw new Error("Admin access required.");
    const {supabaseAdmin}=await import("@/integrations/supabase/client.server");
    const result=await supabaseAdmin.from("monetization_products")
      .update({price:data.price,is_active:data.isActive})
      .eq("id",data.productId)
      .select("id,price,is_active")
      .maybeSingle();
    check(result.error);
    if(!result.data) throw new Error("Pricing product not found.");
    return result.data;
  });
