import { queryOptions } from "@tanstack/react-query";
import { getEmployerInterviews } from "./interviews.functions";

export const employerInterviewsQuery = queryOptions({
  queryKey: ["employer-interviews"],
  queryFn: () => getEmployerInterviews(),
  staleTime: 0,
  refetchInterval: 30_000,
});
