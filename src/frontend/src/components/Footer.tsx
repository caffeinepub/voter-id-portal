import { Link } from "@tanstack/react-router";

export default function Footer() {
  const year = new Date().getFullYear();
  const utmLink = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`;

  return (
    <footer
      style={{ backgroundColor: "#F1DDC7" }}
      className="border-t border-border"
    >
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
          {/* About */}
          <div>
            <h3 className="font-bold text-sm mb-3" style={{ color: "#0D1B5A" }}>
              Election Commission of India
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              The Election Commission of India is an autonomous constitutional
              authority responsible for administering election processes in
              India.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-sm mb-3" style={{ color: "#0D1B5A" }}>
              Quick Links
            </h3>
            <ul className="space-y-1.5">
              <li>
                <Link
                  to="/"
                  className="text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  Register as Voter
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-sm mb-3" style={{ color: "#0D1B5A" }}>
              Contact &amp; Helpline
            </h3>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              <li>📞 Toll Free: 1950</li>
              <li>📧 complaints@eci.gov.in</li>
              <li>🌐 www.eci.gov.in</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border/50 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground text-center">
            © {year} Election Commission of India. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground text-center">
            Built with ❤️ using{" "}
            <a
              href={utmLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
