import { useQuery } from "@tanstack/react-query";
import { postSignupverify } from "@/generated/orval/endpoints/auth/auth";
import { SIGNUP_TOKEN_QUERY_KEY } from "@/features/auth/models/signupToken";

export type SignupEmail =
  { status: "loading" } | { status: "invalid" } | { status: "failed"; retry: () => void } | Verified;

type Verified = { status: "ready"; email: string };

export function useSignupEmail(token: string): SignupEmail {
  // A query although it is a POST: it only reads, and has to run as soon as the page is shown.
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: [SIGNUP_TOKEN_QUERY_KEY, token],
    queryFn: ({ signal }) => postSignupverify({ token }, { signal }),
    retry: false,
    staleTime: Infinity,
    // Asked again on the next visit, because the token may have been used meanwhile.
    gcTime: 0,
  });
  if (data) return { status: "ready", email: data.data.email };
  if (isFetching || !error) return { status: "loading" };
  if ((error as { status?: number }).status === 410) return { status: "invalid" };
  return { status: "failed", retry: () => void refetch() };
}
