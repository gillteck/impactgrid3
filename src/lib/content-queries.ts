import { queryOptions } from "@tanstack/react-query";
import { getArticles, getHomeSlides, getPortfolio, getServices, getTeam } from "./content.functions";

export const homeSlidesQuery = queryOptions({
  queryKey: ["home-slides"],
  queryFn: () => getHomeSlides(),
  staleTime: 60000,
});
export const articlesQuery = queryOptions({
  queryKey: ["articles"],
  queryFn: () => getArticles(),
  staleTime: 60000,
});
export const portfolioQuery = queryOptions({
  queryKey: ["portfolio"],
  queryFn: () => getPortfolio(),
  staleTime: 60000,
});
export const servicesQuery = queryOptions({
  queryKey: ["services"],
  queryFn: () => getServices(),
  staleTime: 60000,
});
export const teamQuery = queryOptions({
  queryKey: ["team"],
  queryFn: () => getTeam(),
  staleTime: 60000,
});
