-- Bind each service request to the actual owner of the selected listing.
-- Prevents a requester from choosing an arbitrary owner_id when creating a request.

DROP POLICY IF EXISTS "Customers create requests for approved listings"
ON public.service_listing_requests;

CREATE POLICY "Customers create requests for approved listings"
ON public.service_listing_requests
FOR INSERT
TO authenticated
WITH CHECK (
  requester_id = (SELECT auth.uid())
  AND owner_id <> (SELECT auth.uid())
  AND status = 'pending'
  AND owner_response IS NULL
  AND EXISTS (
    SELECT 1
    FROM public.service_listings l
    WHERE l.id = service_listing_requests.listing_id
      AND l.owner_id = service_listing_requests.owner_id
      AND l.status = 'approved'
      AND (
        (service_listing_requests.request_type = 'property_viewing' AND l.listing_type = 'property')
        OR (service_listing_requests.request_type = 'accommodation_booking' AND l.listing_type = 'accommodation')
        OR (service_listing_requests.request_type = 'service_quote' AND l.listing_type = 'home_service')
        OR (service_listing_requests.request_type = 'seller_enquiry' AND l.listing_type = 'marketplace')
      )
  )
);
