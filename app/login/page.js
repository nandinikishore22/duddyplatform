import { Suspense } from "react";
import { LoginPanel } from "@/components/LoginPanel";
import { isDemoLoginAllowed } from "@/lib/duddy";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="container-page flex justify-center pt-14 sm:pt-20">
      <div className="card w-full max-w-md p-7 sm:p-8">
        <Suspense fallback={<p className="text-muted py-10 text-center">Loading…</p>}>
          <LoginPanel demo={isDemoLoginAllowed()} />
        </Suspense>
      </div>
    </div>
  );
}
