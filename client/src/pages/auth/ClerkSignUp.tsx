import { SignUp } from '@clerk/clerk-react';

export default function ClerkSignUp() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignUp 
        routing="path" 
        path="/signup"
        signInUrl="/signin"
        fallbackRedirectUrl="/dashboard"
        forceRedirectUrl="/dashboard"
      />
    </div>
  );
}
