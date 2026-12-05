import { queryOptions } from '@tanstack/react-query';
import { getMarketplace, getAdminData } from './marketplace.functions';
import { getPublicJobPosts } from './job-posts.functions';
export const marketplaceQuery = queryOptions({queryKey:['marketplace'],queryFn:()=>getMarketplace(),staleTime:60_000});
export const adminQuery = queryOptions({queryKey:['admin-data'],queryFn:()=>getAdminData(),staleTime:0});

export const publicJobPostsQuery = queryOptions({queryKey:['public-job-posts'],queryFn:()=>getPublicJobPosts(),staleTime:30_000});
