import { ArrowDown } from "lucide-react";
import { Link } from "react-router-dom";

export const HeroSection = () => {
  return (
    <>
      <section
        id="hero"
        className="relative min-h-screen flex flex-col items-center justify-center px-4"
      >
        <div className="container max-w-4xl mx-auto text-center z-10">
          <div className="space-y-6">
            <h1 className="text-4xl md:text-6xl tracking-tight font-serif">
              <span className="opacity-0 animate-fade-in"> Welcome</span>
              <span className="text-[#234451] opacity-0 animate-fade-in-delay-1">
                {" "}
                To
              </span>
              <span className="text-gradient ml-2 opacity-0 animate-fade-in-delay-2">
                {" "}
                Materna
              </span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-2-2xl mx-auto opacity-0 animate-fade-in-delay-3 font-sans">
              Built to support mothers, not overlook them.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-4 opacity-0 animate-fade-in-delay-4">
              <Link to="/normal" className="cosmic-button font-sans">
                Something feels wrong
              </Link>
              <Link to="/signup" className="font-sans font-medium underline">
                Start Your Journey
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center animate-bounce">
          <span className="text-sm text-muted-foreground mb-2"> Scroll </span>
          <ArrowDown className="h-5 w-5 text-[#234451]" />
        </div>
      </section>

      <div className="mt-12 max-w-xl text-center text-xs text-[hsl(var(--foreground))] px-4 mx-auto">
        <p className="italic leading-relaxed">
          <strong className="block mb-1 text-red-500">DISCLAIMER</strong>
          Materna is currently in early-stage development.
          <br />
          Please do not submit any personal or health-related data. <br />
        </p>
      </div>
    </>
  );
};
