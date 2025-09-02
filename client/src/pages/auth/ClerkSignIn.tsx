import { SignIn } from '@clerk/clerk-react';

export default function ClerkSignIn() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignIn 
        routing="path" 
        path="/signin"
        signUpUrl="/signup"
        fallbackRedirectUrl="/dashboard"
        forceRedirectUrl="/dashboard"
      />
    </div>
  );
}
