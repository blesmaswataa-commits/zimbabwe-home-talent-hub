import { queryOptions } from '@tanstack/react-query';
import { getMarketplace, getAdminData } from './marketplace.functions';
import { getPublicJobPosts, getMyJobApplications, getMySavedJobs, getMyJobPosts, getMyAccountOverview } from './job-posts.functions';
export const marketplaceQuery = queryOptions({queryKey:['marketplace'],queryFn:()=>getMarketplace(),staleTime:60_000});
export const adminQuery = queryOptions({queryKey:['admin-data'],queryFn:()=>getAdminData(),staleTime:0});

export const publicJobPostsQuery = queryOptions({queryKey:['public-job-posts'],queryFn:()=>getPublicJobPosts(),staleTime:0,refetchOnMount:'always'});
export const myJobApplicationsQuery = queryOptions({queryKey:['my-job-applications'],queryFn:()=>getMyJobApplications(),staleTime:0});
export const mySavedJobsQuery = queryOptions({queryKey:['my-saved-jobs'],queryFn:()=>getMySavedJobs(),staleTime:0});
export const myJobPostsQuery = queryOptions({queryKey:['my-job-posts'],queryFn:()=>getMyJobPosts(),staleTime:0});
export const myAccountOverviewQuery = queryOptions({queryKey:['my-account-overview'],queryFn:()=>getMyAccountOverview(),staleTime:0});
