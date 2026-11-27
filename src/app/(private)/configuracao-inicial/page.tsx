import type { Metadata } from "next";
import { OnboardingScreen } from "@/modules/onboarding";

export const metadata: Metadata = { title: "Configuração inicial" };

export default function OnboardingPage() { return <OnboardingScreen />; }
