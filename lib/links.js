// Safe to import from client components.
export const duddyAppUrl = process.env.NEXT_PUBLIC_DUDDY_APP_URL || "https://app.duddy.io";
export const duddyProjectsUrl = `${duddyAppUrl}/project/apps`;
export const duddySignupUrl = `${duddyAppUrl}/project/apps?create=true`;
