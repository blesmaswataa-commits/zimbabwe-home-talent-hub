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
    const role=await context.supabase.rpc("has_role",{_user_id:context.userId,_role:"admin"});
    if(role.error||!role.data) throw new Error("Admin access required.");
    const {supabaseAdmin}=await import("@/integrations/supabase/client.server");
    const order=await supabaseAdmin.from("monetization_orders").select("*").eq("id",data.orderId).eq("payment_status","submitted").maybeSingle();
    if(order.error||!order.data) throw new Error("This payment is no longer awaiting review.");
    const o=order.data;
    if(data.decision==="paid"){
      const product=await supabaseAdmin.from("monetization_products").select("duration_days,product_kind").eq("id",o.product_id).single();
      if (product.error || !product.data) throw new Error("The selected payment product is no longer available.");
      const now=new Date();
      const days=product.data.duration_days ?? 30;
      const endsAt=new Date(now.getTime()+days*86400000).toISOString();
      let promotionInserted=false;
      let subscriptionInserted=false;
      let workerBefore:{listing:string;boost_expires_at:string|null}|null=null;
      if(product.data.product_kind==="promotion"){
        if(!o.target_id||!o.target_type) throw new Error("This promotion order has no eligible listing attached.");
        let ownerId:string|null=null;
        let valid=false;
        if(o.target_type==="worker"&&o.service_area==="recruitment"){
          const row=await supabaseAdmin.from("workers").select("auth_user_id,status,listing,boost_expires_at").eq("id",o.target_id).maybeSingle();
          ownerId=row.data?.auth_user_id??null;
          valid=row.data?.status==="approved";
          if(valid&&row.data) workerBefore={listing:row.data.listing,boost_expires_at:row.data.boost_expires_at};
        }else if(o.target_type==="vacancy"&&o.service_area==="recruitment"){
          const row=await supabaseAdmin.from("job_posts").select("employer_id,status").eq("id",o.target_id).maybeSingle();
          ownerId=row.data?.employer_id??null;valid=row.data?.status==="approved";
        }else if(["property","accommodation","marketplace_item","home_service"].includes(o.target_type)){
          const expected=({property:"property",accommodation:"accommodation",marketplace_item:"marketplace",home_service:"home_service"} as const)[o.target_type as "property"|"accommodation"|"marketplace_item"|"home_service"];
          const area=expected==="home_service"?"home_services":expected==="marketplace"?"marketplace":expected;
          const row=await supabaseAdmin.from("service_listings").select("owner_id,status,listing_type").eq("id",o.target_id).maybeSingle();
          ownerId=row.data?.owner_id??null;valid=row.data?.status==="approved"&&row.data?.listing_type===expected&&o.service_area===area;
        }
        if(!valid||ownerId!==o.user_id) throw new Error("This listing is no longer approved or is not owned by the customer. Resolve the payment before confirming it.");
        const promo=await supabaseAdmin.from("monetization_promotions").insert({order_id:o.id,user_id:o.user_id,service_area:o.service_area,target_type:o.target_type,target_id:o.target_id,starts_at:now.toISOString(),ends_at:endsAt,status:"active"});
        if(promo.error) throw new Error(promo.error.message);
        promotionInserted=true;
        if(o.target_type==="worker"){
          const workerUpdate=await supabaseAdmin.from("workers").update({listing:"featured",boost_expires_at:endsAt}).eq("id",o.target_id).eq("status","approved");
          if(workerUpdate.error){
            await supabaseAdmin.from("monetization_promotions").delete().eq("order_id",o.id);
            throw new Error(workerUpdate.error.message);
          }
        }
      }else if(product.data.product_kind==="subscription"){
        const sub=await supabaseAdmin.from("business_subscriptions").insert({order_id:o.id,user_id:o.user_id,product_id:o.product_id,plan_code:o.product_code,status:"active",starts_at:now.toISOString(),ends_at:endsAt});
        if(sub.error) throw new Error(sub.error.message);
        subscriptionInserted=true;
      }else{
        throw new Error("This product type cannot be activated.");
      }
      const update=await supabaseAdmin.from("monetization_orders").update({payment_status:"paid",paid_at:now.toISOString(),verified_at:now.toISOString(),verified_by:context.userId,admin_note:data.adminNote||null}).eq("id",o.id).eq("payment_status","submitted").select("id").maybeSingle();
      if(update.error||!update.data){
        if(promotionInserted) await supabaseAdmin.from("monetization_promotions").delete().eq("order_id",o.id);
        if(subscriptionInserted) await supabaseAdmin.from("business_subscriptions").delete().eq("order_id",o.id);
        if(workerBefore&&o.target_id){
          await supabaseAdmin.from("workers").update({listing:workerBefore.listing,boost_expires_at:workerBefore.boost_expires_at}).eq("id",o.target_id);
        }
        if(update.error) throw new Error(update.error.message);
        throw new Error("Payment was already reviewed; activation changes were rolled back.");
      }
    } else {
      const update=await supabaseAdmin.from("monetization_orders").update({payment_status:"rejected",verified_at:new Date().toISOString(),verified_by:context.userId,admin_note:data.adminNote||"Payment could not be verified."}).eq("id",o.id).eq("payment_status","submitted").select("id").maybeSingle();
      check(update.error); if(!update.data) throw new Error("Payment was already reviewed.");
    }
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
