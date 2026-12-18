import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageHead } from '@/lib/brand';

export const Route = createFileRoute("/portfolio")({
  beforeLoad: () => {
    throw redirect({ to: "/who-we-serve", replace: true });
  },
  head: () => pageHead('Impact Grid Portfolio', 'Professional projects and solutions from Impact Grid.'),
});
