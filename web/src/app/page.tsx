import { Outfit } from "next/font/google";
import { Capabilities } from "@/components/home/capabilities";
import { Hero } from "@/components/home/hero";
import { HomeFooter } from "@/components/home/home-footer";
import { HomeHeader } from "@/components/home/home-header";
import { IntroProvider } from "@/components/home/intro";
import { ProjectFaq } from "@/components/home/project-faq";
import { ProjectOverview } from "@/components/home/project-overview";
import { ProjectWorkflow } from "@/components/home/project-workflow";

const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"] });

export default function Home() {
  return (
    <div id="top" className={`${outfit.variable} flex min-h-screen flex-1 flex-col bg-background font-[family-name:var(--font-outfit)] text-foreground`}>
      <IntroProvider>
        <HomeHeader />
        <main className="flex flex-1 flex-col">
          <Hero />
          <Capabilities />
          <ProjectWorkflow />
          <ProjectOverview />
          <ProjectFaq />
        </main>
        <HomeFooter />
      </IntroProvider>
    </div>
  );
}
