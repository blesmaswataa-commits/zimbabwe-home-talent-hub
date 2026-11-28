import { queryOptions } from '@tanstack/react-query';
import { getMarketplace, getAdminData } from './marketplace.functions';
export const marketplaceQuery = queryOptions({queryKey:['marketplace'],queryFn:()=>getMarketplace(),staleTime:60_000});
export const adminQuery = queryOptions({queryKey:['admin-data'],queryFn:()=>getAdminData(),staleTime:0});
