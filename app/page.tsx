import { redirect } from "next/navigation";
import { getSession } from "../lib/auth";
import LandingPage from "../Components/landing/LandingPage";

export default async function Home() {
  const session = await getSession();

  if (session) {
    redirect(session.onboardingComplete ? "/dashboard" : "/onboarding");
  }

  return <LandingPage />;
}
