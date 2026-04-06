import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Copy,
  History,
  Loader2,
  Lock,
  MapPin,
  Phone,
  Printer,
  RefreshCw,
  ScrollText,
  Search,
  ShieldCheck,
  User,
  UserCheck,
  UserPlus,
  Users,
  Vote,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type {
  Application,
  VoterLookupResult,
  VotingHistory,
} from "../backend.d";
import { useBackend } from "../hooks/useBackend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { generateVoterFromAadhaar } from "../utils/generateVoter";

export default function Home() {
  const navigate = useNavigate();
  const lookupRef = useRef<HTMLDivElement>(null);
  const { actor } = useBackend();
  const { login, isLoggingIn, identity } = useInternetIdentity();

  // Voter lookup state
  const [aadhaarInput, setAadhaarInput] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState<VoterLookupResult | null>(
    null,
  );
  const [lookupError, setLookupError] = useState("");

  // Voting history state
  const [votingHistory, setVotingHistory] = useState<VotingHistory[]>([]);
  const [historyExpanded, setHistoryExpanded] = useState(false);

  // Application tracking state
  const [trackingRef, setTrackingRef] = useState("");
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingResult, setTrackingResult] = useState<Application | null>(
    null,
  );
  const [trackingNotFound, setTrackingNotFound] = useState(false);
  const [trackingError, setTrackingError] = useState("");

  // Admin card state
  const [adminCheckLoading, setAdminCheckLoading] = useState(false);
  const [adminError, setAdminError] = useState("");

  const handleLookup = useCallback(
    (numberToLookup?: string) => {
      const num = (numberToLookup ?? aadhaarInput).trim();
      if (!num || num.length !== 12) return;
      setLookupLoading(true);
      setLookupResult(null);
      setLookupError("");
      setVotingHistory([]);
      setHistoryExpanded(false);
      // Small timeout to show loading state briefly
      setTimeout(() => {
        const { result, votingHistory: history } =
          generateVoterFromAadhaar(num);
        setLookupResult(result);
        setVotingHistory(history);
        setLookupLoading(false);
      }, 400);
    },
    [aadhaarInput],
  );

  // Auto-lookup when 12 digits are entered
  useEffect(() => {
    if (aadhaarInput.length === 12) {
      handleLookup(aadhaarInput);
    } else if (aadhaarInput.length < 12) {
      setLookupResult(null);
      setLookupError("");
      setVotingHistory([]);
      setHistoryExpanded(false);
    }
  }, [aadhaarInput, handleLookup]);

  const handleTrackApplication = async () => {
    const ref = trackingRef.trim();
    if (!ref) return;
    if (!actor) {
      setTrackingError("Backend not ready, please try again.");
      return;
    }
    setTrackingLoading(true);
    setTrackingResult(null);
    setTrackingNotFound(false);
    setTrackingError("");
    try {
      const result = await actor.getApplicationByReference(ref);
      if (result.__kind__ === "Some") {
        setTrackingResult(result.value);
      } else {
        setTrackingNotFound(true);
      }
    } catch {
      setTrackingError("Failed to track application. Please try again.");
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleAdminLogin = async () => {
    if (identity && actor) {
      setAdminCheckLoading(true);
      setAdminError("");
      try {
        const isAdmin = await actor.isCallerAdmin();
        if (isAdmin) {
          void navigate({ to: "/admin" });
        } else {
          setAdminError("Your account does not have admin privileges.");
        }
      } catch {
        setAdminError("Failed to verify admin access.");
      } finally {
        setAdminCheckLoading(false);
      }
    } else {
      login();
    }
  };

  const scrollToLookup = () => {
    lookupRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const maskMobile = (mobile: string) => {
    if (!mobile || mobile.length < 4) return mobile;
    return `XXXXXX${mobile.slice(-4)}`;
  };

  const maskAadhaar = (aadhaar: string) => {
    if (!aadhaar || aadhaar.length < 4) return aadhaar;
    return `XXXX XXXX ${aadhaar.slice(-4)}`;
  };

  const handlePrintVoterCard = () => {
    if (!lookupResult) return;
    const voter = lookupResult.voter;
    const printWindow = window.open("", "_blank", "width=800,height=600");
    if (!printWindow) return;
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Voter ID Card</title>
  <style>
    @page { size: A5 landscape; margin: 0; }
    body { margin: 0; padding: 0; font-family: Arial, sans-serif; background: #fff; }
    .card-wrapper { width: 148mm; height: 105mm; display: flex; align-items: center; justify-content: center; }
    .card { width: 140mm; height: 95mm; border: 3px solid #0D1B5A; border-radius: 10px; overflow: hidden; display: flex; flex-direction: column; }
    .card-header { background: linear-gradient(90deg, #FF9933 0%, #FFFFFF 50%, #138808 100%); padding: 8px 14px; display: flex; align-items: center; justify-content: space-between; }
    .card-header-center { text-align: center; flex: 1; }
    .eci-title { font-size: 13px; font-weight: 900; color: #0D1B5A; letter-spacing: 1px; text-transform: uppercase; }
    .eci-subtitle { font-size: 9px; color: #333; margin-top: 2px; }
    .card-body { display: flex; flex: 1; padding: 12px 14px; gap: 14px; background: #FAFAFA; }
    .photo-box { width: 55px; height: 65px; border: 2px solid #0D1B5A; border-radius: 4px; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #E5E7EB; flex-shrink: 0; }
    .photo-box img { width: 100%; height: 100%; object-fit: cover; }
    .photo-placeholder { font-size: 24px; color: #9CA3AF; }
    .voter-details { flex: 1; }
    .detail-row { display: flex; margin-bottom: 5px; align-items: baseline; }
    .detail-label { font-size: 8px; color: #6B7280; text-transform: uppercase; width: 55px; flex-shrink: 0; font-weight: 600; }
    .detail-value { font-size: 11px; color: #0D1B5A; font-weight: 700; }
    .detail-value.name { font-size: 13px; }
    .voter-id-row { margin-top: 6px; padding-top: 6px; border-top: 1px dashed #0D1B5A; }
    .voter-id-label { font-size: 8px; color: #6B7280; text-transform: uppercase; font-weight: 600; }
    .voter-id-value { font-size: 14px; font-weight: 900; color: #0D1B5A; letter-spacing: 2px; font-family: monospace; }
    .card-footer { background: #0D1B5A; padding: 5px 14px; display: flex; align-items: center; justify-content: space-between; }
    .card-footer-text { font-size: 8px; color: rgba(255,255,255,0.85); }
    .tricolor-strip { height: 4px; background: linear-gradient(90deg, #FF9933 0%, #FF9933 33%, #FFFFFF 33%, #FFFFFF 66%, #138808 66%, #138808 100%); }
  </style>
</head>
<body>
<div class="card-wrapper">
  <div class="card">
    <div class="tricolor-strip"></div>
    <div class="card-header">
      <div class="card-header-center">
        <div class="eci-title">&#x1F1EE;&#x1F1F3; Election Commission of India</div>
        <div class="eci-subtitle">Electors Photo Identity Card (EPIC)</div>
      </div>
    </div>
    <div class="card-body">
      <div class="photo-box">
        ${voter.photoUrl ? `<img src="${voter.photoUrl}" alt="Photo" />` : `<div class="photo-placeholder">&#128100;</div>`}
      </div>
      <div class="voter-details">
        <div class="detail-row">
          <span class="detail-label">Name</span>
          <span class="detail-value name">${voter.fullName.toUpperCase()}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Age</span>
          <span class="detail-value">${Number(voter.age)} Years</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Gender</span>
          <span class="detail-value">${voter.gender}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">D.O.B.</span>
          <span class="detail-value">${voter.dateOfBirth}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Address</span>
          <span class="detail-value" style="font-size:9px;">${voter.houseNo}, ${voter.street}, ${voter.city}, ${voter.state} - ${voter.pinCode}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Aadhaar</span>
          <span class="detail-value">${maskAadhaar(voter.aadhaarNumber)}</span>
        </div>
        <div class="voter-id-row">
          <div class="voter-id-label">Voter ID Number</div>
          <div class="voter-id-value">IND${String(voter.id).padStart(9, "0")}</div>
        </div>
      </div>
    </div>
    <div class="card-footer">
      <span class="card-footer-text">Government of India &bull; This card is non-transferable</span>
      <span class="card-footer-text">Valid for elections across India</span>
    </div>
  </div>
</div>
</body>
</html>`;
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  const lastDigit = aadhaarInput.slice(-1);
  const isIneligibleByAadhaar = ["1", "5", "9"].includes(lastDigit);
  const isEligible = lookupResult
    ? !isIneligibleByAadhaar && Number(lookupResult.voter.age) >= 19
    : false;

  const formatSubmittedAt = (timestamp: bigint) => {
    // Nanoseconds to milliseconds
    const ms = Number(timestamp) / 1_000_000;
    return new Date(ms).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "approved":
        return { bg: "#D1FAE5", text: "#065F46", border: "#6EE7B7" };
      case "rejected":
        return { bg: "#FEE2E2", text: "#991B1B", border: "#FECACA" };
      default:
        return { bg: "#FEF3C7", text: "#92400E", border: "#FCD34D" };
    }
  };

  return (
    <div className="bg-background">
      {/* Hero Section */}
      <section className="bg-white border-b border-border">
        <div className="w-full px-4 py-6 sm:py-10 sm:max-w-6xl sm:mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div
                className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full mb-4"
                style={{ backgroundColor: "#FFF3E0", color: "#FF9933" }}
              >
                <Vote className="h-3 w-3" />
                National Voter Registration System
              </div>
              <h1
                className="text-3xl sm:text-5xl font-extrabold leading-tight mb-3"
                style={{ color: "#111827" }}
              >
                Your Vote is
                <br />
                <span style={{ color: "#138808" }}>Your Power</span>
              </h1>
              <p className="text-muted-foreground mb-6 text-sm sm:text-base leading-relaxed">
                Access your voter information, verify registration status, and
                apply for a new voter ID card through the official Election
                Commission portal.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  size="lg"
                  onClick={scrollToLookup}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-6 w-full sm:w-auto"
                  data-ocid="hero.check_status.button"
                >
                  <Search className="h-4 w-4 mr-2" />
                  Check Voter Status
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate({ to: "/register" })}
                  className="rounded-full px-6 border-primary text-primary hover:bg-secondary w-full sm:w-auto"
                  data-ocid="hero.register.button"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Register as Voter
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="hidden lg:block"
            >
              <img
                src="/assets/generated/voter-portal-hero.dim_1200x300.jpg"
                alt="Voter Identification Portal banner"
                className="w-full rounded-xl shadow-card object-cover"
                style={{ maxHeight: "260px" }}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <div style={{ backgroundColor: "#138808" }} className="w-full">
        <div className="max-w-6xl mx-auto px-4 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Registered Voters", value: "94.5 Crore" },
            { label: "States Covered", value: "28 States" },
            { label: "Constituencies", value: "543" },
            { label: "Polling Stations", value: "10.5 Lakh" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-white font-bold text-lg">{stat.value}</div>
              <div className="text-white/75 text-xs">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full px-4 py-6 sm:py-8 sm:max-w-6xl sm:mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Voter Lookup */}
          <div
            className="lg:col-span-2 space-y-6"
            ref={lookupRef}
            id="voter-lookup-section"
          >
            {/* Voter Lookup Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <Card className="shadow-card border-border">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: "#E8F5E9" }}
                    >
                      <Search
                        className="h-4 w-4"
                        style={{ color: "#138808" }}
                      />
                    </div>
                    <CardTitle className="text-lg" style={{ color: "#0D1B5A" }}>
                      Voter Lookup
                    </CardTitle>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Enter your 12-digit Aadhaar number — details will appear
                    automatically
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      inputMode="numeric"
                      placeholder="Enter 12-digit Aadhaar Number"
                      value={aadhaarInput}
                      onChange={(e) => {
                        const val = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 12);
                        setAadhaarInput(val);
                      }}
                      onKeyDown={(e) =>
                        e.key === "Enter" && void handleLookup()
                      }
                      className="flex-1 h-12 text-base"
                      maxLength={12}
                      data-ocid="lookup.aadhaar.input"
                    />
                    <Button
                      onClick={() => void handleLookup()}
                      disabled={lookupLoading || aadhaarInput.length !== 12}
                      className="bg-primary text-primary-foreground hover:bg-primary/90 px-5 h-12"
                      data-ocid="lookup.verify.button"
                    >
                      {lookupLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Verify"
                      )}
                    </Button>
                  </div>
                  {lookupError && (
                    <p
                      className="text-destructive text-xs mt-2"
                      data-ocid="lookup.error_state"
                    >
                      {lookupError}
                    </p>
                  )}

                  {/* Skeleton while loading */}
                  {lookupLoading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-4 rounded-lg border border-border overflow-hidden"
                      data-ocid="lookup.loading_state"
                    >
                      <div className="px-4 py-3 bg-muted flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        <span className="text-sm text-muted-foreground">
                          Fetching voter details...
                        </span>
                      </div>
                      <div className="p-4 space-y-3 bg-white">
                        <div className="grid grid-cols-3 gap-4">
                          <div className="space-y-1.5">
                            <Skeleton className="h-3 w-16" />
                            <Skeleton className="h-5 w-28" />
                          </div>
                          <div className="space-y-1.5">
                            <Skeleton className="h-3 w-8" />
                            <Skeleton className="h-5 w-14" />
                          </div>
                          <div className="space-y-1.5">
                            <Skeleton className="h-3 w-12" />
                            <Skeleton className="h-5 w-16" />
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          <div className="space-y-1.5">
                            <Skeleton className="h-3 w-20" />
                            <Skeleton className="h-5 w-16" />
                          </div>
                          <div className="space-y-1.5">
                            <Skeleton className="h-3 w-24" />
                            <Skeleton className="h-5 w-12" />
                          </div>
                          <div className="space-y-1.5">
                            <Skeleton className="h-3 w-14" />
                            <Skeleton className="h-5 w-20" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Not Found */}
                  {/* Lookup Result */}
                  {lookupResult && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 rounded-lg border overflow-hidden"
                      style={{
                        borderColor: isEligible ? "#138808" : "#9CA3AF",
                      }}
                      data-ocid="lookup.result.card"
                    >
                      {/* Result Header */}
                      <div
                        className="px-4 py-3 flex items-center gap-2"
                        style={{
                          backgroundColor: isEligible ? "#E8F5E9" : "#F3F4F6",
                        }}
                      >
                        <CheckCircle2
                          className="h-4 w-4"
                          style={{ color: "#138808" }}
                        />
                        <span
                          className="text-sm font-semibold"
                          style={{ color: "#138808" }}
                        >
                          Voter Record Found
                        </span>
                        <div className="ml-auto flex items-center gap-2">
                          <Badge
                            className="text-xs"
                            style={{
                              backgroundColor: lookupResult.voter.isActive
                                ? "#138808"
                                : "#9CA3AF",
                              color: "white",
                            }}
                          >
                            {lookupResult.voter.isActive
                              ? "Active"
                              : "Inactive"}
                          </Badge>
                          <Badge
                            className="text-xs flex items-center gap-1"
                            style={{
                              backgroundColor: isEligible
                                ? "#1E40AF"
                                : "#DC2626",
                              color: "white",
                            }}
                          >
                            <UserCheck className="h-3 w-3" />
                            {isEligible ? "Eligible to Vote" : "Not Eligible"}
                          </Badge>
                        </div>
                      </div>

                      {/* Voter Name Hero Row */}
                      <div
                        className="px-4 pt-4 pb-3 border-b"
                        style={{ borderColor: "#E5E7EB" }}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-bold flex-shrink-0 overflow-hidden"
                            style={{ backgroundColor: "#138808" }}
                          >
                            {lookupResult.voter.photoUrl ? (
                              <img
                                src={lookupResult.voter.photoUrl}
                                alt={lookupResult.voter.fullName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              lookupResult.voter.fullName
                                .split(" ")
                                .map((n) => n[0])
                                .slice(0, 2)
                                .join("")
                            )}
                          </div>
                          <div>
                            <div
                              className="text-xl font-bold"
                              style={{ color: "#0D1B5A" }}
                            >
                              {lookupResult.voter.fullName}
                            </div>
                            <div className="flex items-center gap-3 mt-0.5">
                              <span className="text-sm text-muted-foreground">
                                Age:{" "}
                                <span className="font-semibold text-foreground">
                                  {Number(lookupResult.voter.age)} yrs
                                </span>
                              </span>
                              <span className="text-muted-foreground">·</span>
                              <span className="text-sm text-muted-foreground">
                                {lookupResult.voter.gender}
                              </span>
                              <span className="text-muted-foreground">·</span>
                              <span className="text-sm text-muted-foreground font-mono text-xs">
                                ID: IND
                                {String(lookupResult.voter.id).padStart(9, "0")}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Detail Grid */}
                      <div className="p-4 bg-white">
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          <div
                            className="p-3 rounded-lg"
                            style={{ backgroundColor: "#F9FAFB" }}
                          >
                            <div className="flex items-center gap-1.5 mb-1">
                              <History className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">
                                Times Voted
                              </span>
                            </div>
                            <div
                              className="font-bold text-base"
                              style={{ color: "#0D1B5A" }}
                            >
                              {Number(lookupResult.votingHistoryCount)}
                            </div>
                          </div>

                          <div
                            className="p-3 rounded-lg"
                            style={{ backgroundColor: "#F9FAFB" }}
                          >
                            <div className="flex items-center gap-1.5 mb-1">
                              <Users className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">
                                Family Eligible
                              </span>
                            </div>
                            <div
                              className="font-bold text-base"
                              style={{ color: "#0D1B5A" }}
                            >
                              {Number(lookupResult.eligibleFamilyMembers)}
                            </div>
                          </div>

                          <div
                            className="p-3 rounded-lg col-span-2 sm:col-span-1"
                            style={{ backgroundColor: "#F9FAFB" }}
                          >
                            <div className="flex items-center gap-1.5 mb-1">
                              <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">
                                Mobile
                              </span>
                            </div>
                            <div
                              className="font-semibold text-sm font-mono"
                              style={{ color: "#0D1B5A" }}
                            >
                              {maskMobile(lookupResult.voter.mobileNumber)}
                            </div>
                          </div>

                          <div
                            className="p-3 rounded-lg col-span-2 sm:col-span-3"
                            style={{ backgroundColor: "#F9FAFB" }}
                          >
                            <div className="flex items-center gap-1.5 mb-1">
                              <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">
                                Address
                              </span>
                            </div>
                            <div
                              className="font-semibold text-sm"
                              style={{ color: "#0D1B5A" }}
                            >
                              {lookupResult.voter.houseNo},{" "}
                              {lookupResult.voter.street},{" "}
                              {lookupResult.voter.city},{" "}
                              {lookupResult.voter.state} -{" "}
                              {lookupResult.voter.pinCode}
                            </div>
                          </div>
                        </div>

                        {/* Eligibility Banner */}
                        <div
                          className="mt-3 p-3 rounded-lg flex items-center gap-3"
                          style={{
                            backgroundColor: isEligible ? "#ECFDF5" : "#FEF2F2",
                            border: `1px solid ${isEligible ? "#6EE7B7" : "#FECACA"}`,
                          }}
                        >
                          {isEligible ? (
                            <CheckCircle2
                              className="h-5 w-5 flex-shrink-0"
                              style={{ color: "#059669" }}
                            />
                          ) : (
                            <XCircle
                              className="h-5 w-5 flex-shrink-0"
                              style={{ color: "#DC2626" }}
                            />
                          )}
                          <div className="flex-1">
                            <div
                              className="font-semibold text-sm"
                              style={{
                                color: isEligible ? "#065F46" : "#991B1B",
                              }}
                            >
                              {isEligible
                                ? "Eligible to Vote"
                                : "Not Eligible to Vote"}
                            </div>
                            <div
                              className="text-xs"
                              style={{
                                color: isEligible ? "#047857" : "#B91C1C",
                              }}
                            >
                              {isEligible
                                ? `Age ${Number(lookupResult.voter.age)} — meets 19+ eligibility requirement`
                                : isIneligibleByAadhaar
                                  ? `Aadhaar ending in ${lastDigit} — not eligible to vote`
                                  : !lookupResult.voter.isActive
                                    ? "Voter record is currently inactive"
                                    : `Age ${Number(lookupResult.voter.age)} — must be 19 or above`}
                            </div>
                          </div>
                        </div>

                        {/* Voting History Section */}
                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={() => setHistoryExpanded((v) => !v)}
                            className="w-full flex items-center justify-between p-3 rounded-lg border border-border bg-white hover:bg-muted/40 transition-colors text-left"
                            data-ocid="lookup.history.toggle"
                          >
                            <div className="flex items-center gap-2">
                              <History
                                className="h-4 w-4"
                                style={{ color: "#0D1B5A" }}
                              />
                              <span
                                className="text-sm font-semibold"
                                style={{ color: "#0D1B5A" }}
                              >
                                Voting History
                              </span>
                              <Badge
                                className="text-xs"
                                style={{
                                  backgroundColor: "#E8F5E9",
                                  color: "#138808",
                                }}
                              >
                                {votingHistory.length}
                              </Badge>
                            </div>
                            {historyExpanded ? (
                              <ChevronUp className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            )}
                          </button>

                          <AnimatePresence>
                            {historyExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.25 }}
                                className="overflow-hidden"
                              >
                                <div className="border border-t-0 border-border rounded-b-lg">
                                  {votingHistory.length === 0 ? (
                                    <div
                                      className="p-4 text-center text-sm text-muted-foreground"
                                      data-ocid="lookup.history.empty_state"
                                    >
                                      No voting history recorded
                                    </div>
                                  ) : (
                                    <div className="divide-y divide-border">
                                      {votingHistory.map((h, idx) => (
                                        <div
                                          key={String(h.id)}
                                          className="px-4 py-3 flex items-start gap-3"
                                          data-ocid={`lookup.history.item.${idx + 1}`}
                                        >
                                          <div
                                            className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                                            style={{
                                              backgroundColor: "#E8F5E9",
                                            }}
                                          >
                                            <Vote
                                              className="h-3.5 w-3.5"
                                              style={{ color: "#138808" }}
                                            />
                                          </div>
                                          <div className="flex-1 min-w-0">
                                            <div
                                              className="font-semibold text-sm"
                                              style={{ color: "#0D1B5A" }}
                                            >
                                              {h.electionName}
                                            </div>
                                            <div className="flex items-center gap-3 mt-0.5">
                                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                <CalendarDays className="h-3 w-3" />
                                                {h.electionDate}
                                              </span>
                                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                <MapPin className="h-3 w-3" />
                                                {h.constituency}
                                              </span>
                                            </div>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        {/* Download / Print Voter Card */}
                        <div className="mt-3">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handlePrintVoterCard}
                            className="w-full flex items-center justify-center gap-2 border-primary text-primary hover:bg-secondary h-11"
                            data-ocid="lookup.print.button"
                          >
                            <Printer className="h-4 w-4" />
                            Download / Print Voter Card
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              <Card className="shadow-card border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg" style={{ color: "#0D1B5A" }}>
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => navigate({ to: "/register" })}
                      className="flex flex-col items-start gap-2 p-4 rounded-lg border border-border bg-white hover:border-primary hover:bg-secondary transition-all text-left group"
                      data-ocid="quick_actions.apply.button"
                    >
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: "#E8F5E9" }}
                      >
                        <UserPlus
                          className="h-5 w-5"
                          style={{ color: "#138808" }}
                        />
                      </div>
                      <div>
                        <div
                          className="font-semibold text-sm"
                          style={{ color: "#0D1B5A" }}
                        >
                          Apply for Voter ID
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Register as a new voter
                        </div>
                      </div>
                    </button>

                    {/* Track Application */}
                    <div className="flex flex-col items-start gap-2 p-4 rounded-lg border border-border bg-white">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: "#FFF3E0" }}
                      >
                        <ClipboardList
                          className="h-5 w-5"
                          style={{ color: "#FF9933" }}
                        />
                      </div>
                      <div className="w-full">
                        <div
                          className="font-semibold text-sm mb-2"
                          style={{ color: "#0D1B5A" }}
                        >
                          Track Application
                        </div>
                        <div className="flex gap-1">
                          <Input
                            placeholder="Reference No."
                            value={trackingRef}
                            onChange={(e) => {
                              setTrackingRef(e.target.value);
                              setTrackingResult(null);
                              setTrackingNotFound(false);
                              setTrackingError("");
                            }}
                            onKeyDown={(e) =>
                              e.key === "Enter" && void handleTrackApplication()
                            }
                            className="h-7 text-xs"
                            data-ocid="quick_actions.track.input"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs border-primary text-primary"
                            onClick={() => void handleTrackApplication()}
                            disabled={trackingLoading || !trackingRef.trim()}
                            data-ocid="quick_actions.track.button"
                          >
                            {trackingLoading ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              "Track"
                            )}
                          </Button>
                        </div>

                        {/* Tracking result */}
                        <AnimatePresence>
                          {trackingError && (
                            <motion.p
                              initial={{ opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              className="text-destructive text-xs mt-2"
                              data-ocid="quick_actions.track.error_state"
                            >
                              {trackingError}
                            </motion.p>
                          )}
                          {trackingNotFound && (
                            <motion.div
                              initial={{ opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              className="mt-2 p-2 rounded text-xs text-destructive bg-destructive/5 border border-destructive/20"
                              data-ocid="quick_actions.track.not_found.error_state"
                            >
                              Application not found
                            </motion.div>
                          )}
                          {trackingResult && (
                            <motion.div
                              initial={{ opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              className="mt-2 p-2 rounded-lg border text-xs space-y-1"
                              style={{
                                backgroundColor: getStatusColor(
                                  trackingResult.status,
                                ).bg,
                                borderColor: getStatusColor(
                                  trackingResult.status,
                                ).border,
                              }}
                              data-ocid="quick_actions.track.result.card"
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span
                                  className="font-mono font-semibold"
                                  style={{ color: "#0D1B5A" }}
                                >
                                  {trackingResult.referenceNumber}
                                </span>
                                <span
                                  className="px-1.5 py-0.5 rounded text-xs font-semibold capitalize"
                                  style={{
                                    backgroundColor: getStatusColor(
                                      trackingResult.status,
                                    ).bg,
                                    color: getStatusColor(trackingResult.status)
                                      .text,
                                    border: `1px solid ${getStatusColor(trackingResult.status).border}`,
                                  }}
                                >
                                  {trackingResult.status}
                                </span>
                              </div>
                              <div style={{ color: "#374151" }}>
                                {trackingResult.fullName}
                              </div>
                              <div className="text-muted-foreground">
                                Submitted:{" "}
                                {formatSubmittedAt(trackingResult.submittedAt)}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-2 p-4 rounded-lg border border-border bg-white">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: "#EEF2FF" }}
                      >
                        <RefreshCw
                          className="h-5 w-5"
                          style={{ color: "#4F46E5" }}
                        />
                      </div>
                      <div>
                        <div
                          className="font-semibold text-sm"
                          style={{ color: "#0D1B5A" }}
                        >
                          Update Details
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Login to update your voter info
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-2 p-4 rounded-lg border border-border bg-white">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: "#F3E8FF" }}
                      >
                        <ScrollText
                          className="h-5 w-5"
                          style={{ color: "#9333EA" }}
                        />
                      </div>
                      <div>
                        <div
                          className="font-semibold text-sm"
                          style={{ color: "#0D1B5A" }}
                        >
                          Electoral Roll
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Download constituency roll
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Registration Preview */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
            >
              <Card
                className="shadow-card border-border overflow-hidden"
                style={{
                  background:
                    "linear-gradient(135deg, #138808 0%, #0B7A20 100%)",
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-white font-bold text-lg mb-1">
                        New Voter Registration
                      </div>
                      <p className="text-white/80 text-sm max-w-md">
                        Are you 18+ and haven&apos;t registered yet? Apply
                        online for your voter ID in minutes. Documents needed:
                        Aadhaar, address proof, and a recent photograph.
                      </p>
                    </div>
                    <Button
                      onClick={() => navigate({ to: "/register" })}
                      className="ml-4 bg-white text-primary hover:bg-white/90 flex-shrink-0 font-semibold"
                      data-ocid="registration_preview.start.button"
                    >
                      Start Application
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right Column: Admin Access */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              <Card className="shadow-card border-border">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: "#FFF3E0" }}
                    >
                      <ShieldCheck
                        className="h-4 w-4"
                        style={{ color: "#FF9933" }}
                      />
                    </div>
                    <CardTitle
                      className="text-base"
                      style={{ color: "#0D1B5A" }}
                    >
                      Admin Portal Access
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div
                    className="p-3 rounded-lg text-xs"
                    style={{
                      backgroundColor: "#FFF8F0",
                      borderLeft: "3px solid #FF9933",
                    }}
                  >
                    <p className="font-medium" style={{ color: "#92400E" }}>
                      Authorized Personnel Only
                    </p>
                    <p className="text-muted-foreground mt-0.5">
                      Admins must authenticate using Internet Identity. Contact
                      your system administrator for access.
                    </p>
                  </div>

                  {identity && (
                    <div className="p-2 rounded text-xs bg-secondary text-muted-foreground break-all">
                      Logged in:{" "}
                      {identity.getPrincipal().toString().slice(0, 20)}...
                    </div>
                  )}

                  {adminError && (
                    <p
                      className="text-destructive text-xs"
                      data-ocid="admin_access.error_state"
                    >
                      {adminError}
                    </p>
                  )}

                  <Button
                    onClick={() => void handleAdminLogin()}
                    disabled={isLoggingIn || adminCheckLoading}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    data-ocid="admin_access.login.button"
                  >
                    {isLoggingIn || adminCheckLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Lock className="h-4 w-4 mr-2" />
                    )}
                    {identity
                      ? "Access Admin Panel"
                      : "Login with Internet Identity"}
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full text-primary border-primary hover:bg-secondary text-sm"
                    onClick={() => navigate({ to: "/admin" })}
                    data-ocid="admin_access.goto_admin.button"
                  >
                    Go to Admin Panel
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Info Card */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
            >
              <Card className="shadow-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base" style={{ color: "#0D1B5A" }}>
                    Important Dates
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    {
                      event: "Voter Registration Deadline",
                      date: "January 1, 2025",
                      color: "#138808",
                    },
                    {
                      event: "Electoral Roll Publication",
                      date: "February 5, 2025",
                      color: "#FF9933",
                    },
                    {
                      event: "General Elections",
                      date: "April \u2013 May 2025",
                      color: "#0D1B5A",
                    },
                  ].map((item) => (
                    <div key={item.event} className="flex items-start gap-2">
                      <div
                        className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <div>
                        <div
                          className="text-xs font-medium"
                          style={{ color: "#111827" }}
                        >
                          {item.event}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {item.date}
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>

            {/* Voter Card Info */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.5 }}
            >
              <Card className="shadow-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle
                    className="text-base flex items-center gap-2"
                    style={{ color: "#0D1B5A" }}
                  >
                    <User className="h-4 w-4" />
                    Voter ID Card
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground mb-3">
                    Look up your voter details above and use the &ldquo;Download
                    / Print Voter Card&rdquo; button to get your official EPIC
                    card.
                  </p>
                  <div
                    className="p-3 rounded-lg text-xs"
                    style={{
                      backgroundColor: "#F0FDF4",
                      borderLeft: "3px solid #138808",
                    }}
                  >
                    <p className="font-medium" style={{ color: "#166534" }}>
                      Sample Aadhaar numbers for testing:
                    </p>
                    <div className="mt-1 space-y-0.5">
                      {[
                        "432156789012",
                        "543267890123",
                        "654378901234",
                        "123456789012",
                      ].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => {
                            setAadhaarInput(num);
                            scrollToLookup();
                          }}
                          className="block font-mono text-primary hover:underline cursor-pointer"
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
