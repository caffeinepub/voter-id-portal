import { Link } from "@tanstack/react-router";
import { Vote } from "lucide-react";

export default function Header() {
  return (
    <header
      className="sticky top-0 z-50 w-full bg-white border-b border-border shadow-xs"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      {/* Tricolor strip */}
      <div
        className="h-1 w-full"
        style={{
          background:
            "linear-gradient(90deg, #FF9933 0%, #FF9933 33%, #FFFFFF 33%, #FFFFFF 66%, #138808 66%, #138808 100%)",
        }}
        aria-hidden="true"
      />

      {/* App bar */}
      <div className="h-14 flex items-center px-4 gap-3">
        {/* Left: Emblem */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: "#0D1B5A" }}
          aria-hidden="true"
        >
          <Vote className="h-4 w-4 text-white" />
        </div>

        {/* Center: Title */}
        <Link to="/" className="flex-1 min-w-0" data-ocid="header.home.link">
          <div
            className="text-base font-bold leading-tight truncate"
            style={{ color: "#0D1B5A" }}
          >
            Voter ID Portal
          </div>
          <div className="text-xs text-muted-foreground leading-tight truncate">
            Election Commission of India
          </div>
        </Link>

        {/* Right: Decorative flag circle */}
        <div
          className="w-8 h-8 rounded-full flex-shrink-0 overflow-hidden border border-border"
          style={{
            background:
              "linear-gradient(135deg, #FF9933 0%, #FF9933 33%, #ffffff 33%, #ffffff 66%, #138808 66%, #138808 100%)",
          }}
          aria-hidden="true"
        />
      </div>
    </header>
  );
}
