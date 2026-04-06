import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle2,
  History,
  Loader2,
  LogIn,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { Application, Voter, VotingHistory } from "../backend.d";
import { useBackend } from "../hooks/useBackend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu and Kashmir",
  "Puducherry",
];

interface VoterFormData {
  aadhaarNumber: string;
  fullName: string;
  dateOfBirth: string;
  age: string;
  gender: string;
  houseNo: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  mobileNumber: string;
  familyGroupId: string;
  isActive: boolean;
}

const EMPTY_VOTER_FORM: VoterFormData = {
  aadhaarNumber: "",
  fullName: "",
  dateOfBirth: "",
  age: "",
  gender: "",
  houseNo: "",
  street: "",
  city: "",
  state: "",
  pinCode: "",
  mobileNumber: "",
  familyGroupId: "",
  isActive: true,
};

export default function Admin() {
  const { login, isLoggingIn, identity } = useInternetIdentity();
  const { actor } = useBackend();

  const [authChecking, setAuthChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState("");

  const [voters, setVoters] = useState<Voter[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [votingHistory, setVotingHistory] = useState<VotingHistory[]>([]);

  const [loadingVoters, setLoadingVoters] = useState(false);
  const [loadingApps, setLoadingApps] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Voter modal state
  const [voterModalOpen, setVoterModalOpen] = useState(false);
  const [editingVoter, setEditingVoter] = useState<Voter | null>(null);
  const [voterForm, setVoterForm] = useState<VoterFormData>(EMPTY_VOTER_FORM);
  const [voterFormSubmitting, setVoterFormSubmitting] = useState(false);

  // Delete confirm state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [voterToDelete, setVoterToDelete] = useState<Voter | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  // History form state
  const [historyVoterId, setHistoryVoterId] = useState("");
  const [historyForm, setHistoryForm] = useState({
    voterId: "",
    electionName: "",
    electionDate: "",
    constituency: "",
  });
  const [historySubmitting, setHistorySubmitting] = useState(false);

  const checkAdmin = useCallback(async () => {
    if (!actor) return;
    setAuthChecking(true);
    setAuthError("");
    try {
      const result = await actor.isCallerAdmin();
      setIsAdmin(result);
      if (!result) setAuthError("Your account does not have admin privileges.");
    } catch {
      setAuthError("Failed to verify admin access. Please try again.");
    } finally {
      setAuthChecking(false);
    }
  }, [actor]);

  useEffect(() => {
    if (actor) {
      void checkAdmin();
    } else {
      setAuthChecking(false);
    }
  }, [actor, checkAdmin]);

  const loadVoters = useCallback(async () => {
    if (!actor) return;
    setLoadingVoters(true);
    try {
      const data = await actor.getAllVoters();
      setVoters(data);
    } catch {
      toast.error("Failed to load voter records");
    } finally {
      setLoadingVoters(false);
    }
  }, [actor]);

  const loadApplications = useCallback(async () => {
    if (!actor) return;
    setLoadingApps(true);
    try {
      const data = await actor.getAllApplications();
      setApplications(data);
    } catch {
      toast.error("Failed to load applications");
    } finally {
      setLoadingApps(false);
    }
  }, [actor]);

  useEffect(() => {
    if (isAdmin && actor) {
      void Promise.all([loadVoters(), loadApplications()]);
    }
  }, [isAdmin, actor, loadVoters, loadApplications]);

  const loadVotingHistory = async (voterIdStr: string) => {
    if (!voterIdStr || !actor) return;
    setLoadingHistory(true);
    try {
      const data = await actor.getVotingHistory(BigInt(voterIdStr));
      setVotingHistory(data);
    } catch {
      toast.error("Failed to load voting history");
    } finally {
      setLoadingHistory(false);
    }
  };

  const openAddVoterModal = () => {
    setEditingVoter(null);
    setVoterForm(EMPTY_VOTER_FORM);
    setVoterModalOpen(true);
  };

  const openEditVoterModal = (voter: Voter) => {
    setEditingVoter(voter);
    setVoterForm({
      aadhaarNumber: voter.aadhaarNumber,
      fullName: voter.fullName,
      dateOfBirth: voter.dateOfBirth,
      age: Number(voter.age).toString(),
      gender: voter.gender,
      houseNo: voter.houseNo,
      street: voter.street,
      city: voter.city,
      state: voter.state,
      pinCode: voter.pinCode,
      mobileNumber: voter.mobileNumber,
      familyGroupId: voter.familyGroupId,
      isActive: voter.isActive,
    });
    setVoterModalOpen(true);
  };

  const handleVoterFormSubmit = async () => {
    if (!actor) return;
    setVoterFormSubmitting(true);
    try {
      if (editingVoter) {
        await actor.updateVoter(
          editingVoter.id,
          voterForm.aadhaarNumber,
          voterForm.fullName,
          voterForm.dateOfBirth,
          BigInt(voterForm.age || "0"),
          voterForm.gender,
          voterForm.houseNo,
          voterForm.street,
          voterForm.city,
          voterForm.state,
          voterForm.pinCode,
          voterForm.mobileNumber,
          "",
          voterForm.familyGroupId,
          voterForm.isActive,
        );
        toast.success("Voter updated successfully");
      } else {
        const newId = await actor.addVoter(
          voterForm.aadhaarNumber,
          voterForm.fullName,
          voterForm.dateOfBirth,
          BigInt(voterForm.age || "0"),
          voterForm.gender,
          voterForm.houseNo,
          voterForm.street,
          voterForm.city,
          voterForm.state,
          voterForm.pinCode,
          voterForm.mobileNumber,
          "",
          voterForm.familyGroupId || `FG${voterForm.aadhaarNumber.slice(-4)}`,
        );
        toast.success(`Voter added with ID: ${newId.toString()}`);
      }
      setVoterModalOpen(false);
      void loadVoters();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to save voter";
      toast.error(message);
    } finally {
      setVoterFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!voterToDelete || !actor) return;
    setDeleteSubmitting(true);
    try {
      await actor.deleteVoter(voterToDelete.id);
      toast.success("Voter record deleted");
      setDeleteDialogOpen(false);
      setVoterToDelete(null);
      void loadVoters();
    } catch {
      toast.error("Failed to delete voter");
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const handleApprove = async (app: Application) => {
    if (!actor) return;
    try {
      await actor.approveApplication(app.id);
      toast.success(`Application ${app.referenceNumber} approved`);
      void Promise.all([loadApplications(), loadVoters()]);
    } catch {
      toast.error("Failed to approve application");
    }
  };

  const handleReject = async (app: Application) => {
    if (!actor) return;
    try {
      await actor.rejectApplication(app.id);
      toast.success(`Application ${app.referenceNumber} rejected`);
      void loadApplications();
    } catch {
      toast.error("Failed to reject application");
    }
  };

  const handleAddHistory = async () => {
    if (
      !historyForm.voterId ||
      !historyForm.electionName ||
      !historyForm.electionDate ||
      !historyForm.constituency
    ) {
      toast.error("All history fields are required");
      return;
    }
    if (!actor) return;
    setHistorySubmitting(true);
    try {
      await actor.addVotingHistory(
        BigInt(historyForm.voterId),
        historyForm.electionName,
        historyForm.electionDate,
        historyForm.constituency,
      );
      toast.success("Voting history entry added");
      setHistoryForm({
        voterId: "",
        electionName: "",
        electionDate: "",
        constituency: "",
      });
      if (historyVoterId) void loadVotingHistory(historyVoterId);
    } catch {
      toast.error("Failed to add voting history");
    } finally {
      setHistorySubmitting(false);
    }
  };

  const setVoterField = (key: keyof VoterFormData, value: string | boolean) => {
    setVoterForm((prev) => ({ ...prev, [key]: value }));
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "approved":
        return (
          <Badge
            className="text-xs"
            style={{ backgroundColor: "#138808", color: "white" }}
          >
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive" className="text-xs">
            Rejected
          </Badge>
        );
      default:
        return (
          <Badge
            className="text-xs"
            style={{ backgroundColor: "#D97706", color: "white" }}
          >
            Pending
          </Badge>
        );
    }
  };

  // Auth check loading
  if (authChecking) {
    return (
      <div
        className="flex items-center justify-center min-h-[300px]"
        data-ocid="admin.loading_state"
      >
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3 text-primary" />
          <p className="text-muted-foreground">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  // Not logged in or not admin
  if (!identity || !isAdmin) {
    return (
      <div className="w-full px-4 py-10 sm:max-w-md sm:mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="shadow-card" data-ocid="admin.login.card">
            <CardHeader className="text-center pb-3">
              <div
                className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center"
                style={{ backgroundColor: "#FFF3E0" }}
              >
                <ShieldCheck className="h-8 w-8" style={{ color: "#FF9933" }} />
              </div>
              <CardTitle style={{ color: "#0D1B5A" }}>
                Admin Panel Access
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                This area is restricted to authorized Election Commission
                administrators.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {authError && (
                <div
                  className="p-3 rounded-lg text-sm"
                  style={{
                    backgroundColor: "#FEF2F2",
                    color: "#991B1B",
                    border: "1px solid #FECACA",
                  }}
                  data-ocid="admin.login.error_state"
                >
                  {authError}
                </div>
              )}
              <Button
                onClick={login}
                disabled={isLoggingIn}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                data-ocid="admin.login.button"
              >
                {isLoggingIn ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <LogIn className="h-4 w-4 mr-2" />
                )}
                Login with Internet Identity
              </Button>
              {identity && !isAdmin && (
                <Button
                  variant="outline"
                  onClick={() => void checkAdmin()}
                  className="w-full border-primary text-primary"
                  data-ocid="admin.recheck.button"
                >
                  Retry Admin Check
                </Button>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 py-4 sm:py-6 sm:max-w-6xl sm:mx-auto">
      {/* Admin Header */}
      <div className="flex items-center justify-between mb-4 gap-2">
        <div>
          <h1
            className="text-xl sm:text-2xl font-bold"
            style={{ color: "#0D1B5A" }}
          >
            Admin Panel
          </h1>
          <p className="text-sm text-muted-foreground">
            Election Commission of India &#x2014; Voter Management System
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            style={{ backgroundColor: "#E8F5E9", color: "#138808" }}
            className="text-xs font-medium"
          >
            <ShieldCheck className="h-3 w-3 mr-1" /> Admin
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="voters" data-ocid="admin.tabs.panel">
        <TabsList className="mb-4 w-full flex" data-ocid="admin.tabs.tab">
          <TabsTrigger value="voters" data-ocid="admin.voters.tab">
            Voter Records
          </TabsTrigger>
          <TabsTrigger value="applications" data-ocid="admin.applications.tab">
            Applications
          </TabsTrigger>
          <TabsTrigger value="history" data-ocid="admin.history.tab">
            Voting History
          </TabsTrigger>
        </TabsList>

        {/* VOTERS TAB */}
        <TabsContent value="voters">
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg" style={{ color: "#0D1B5A" }}>
                  Voter Records
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void loadVoters()}
                    disabled={loadingVoters}
                    className="border-border"
                    data-ocid="admin.voters.refresh.button"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${loadingVoters ? "animate-spin" : ""}`}
                    />
                  </Button>
                  <Button
                    size="sm"
                    onClick={openAddVoterModal}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    data-ocid="admin.voters.add.button"
                  >
                    <Plus className="h-3.5 w-3.5 mr-1" /> Add Voter
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {loadingVoters ? (
                <div
                  className="flex items-center justify-center p-12"
                  data-ocid="admin.voters.loading_state"
                >
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : voters.length === 0 ? (
                <div
                  className="text-center p-12 text-muted-foreground"
                  data-ocid="admin.voters.empty_state"
                >
                  No voter records found
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table data-ocid="admin.voters.table">
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Aadhaar</TableHead>
                        <TableHead>Age</TableHead>
                        <TableHead>Gender</TableHead>
                        <TableHead>City</TableHead>
                        <TableHead>State</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {voters.map((voter, idx) => (
                        <TableRow
                          key={voter.id.toString()}
                          data-ocid={`admin.voters.row.item.${idx + 1}`}
                        >
                          <TableCell className="font-mono text-xs">
                            {voter.id.toString()}
                          </TableCell>
                          <TableCell className="font-medium">
                            {voter.fullName}
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {voter.aadhaarNumber.slice(0, 4)}****
                            {voter.aadhaarNumber.slice(-4)}
                          </TableCell>
                          <TableCell>{voter.age.toString()}</TableCell>
                          <TableCell>{voter.gender}</TableCell>
                          <TableCell>{voter.city}</TableCell>
                          <TableCell>{voter.state}</TableCell>
                          <TableCell>
                            <Badge
                              className="text-xs"
                              style={{
                                backgroundColor: voter.isActive
                                  ? "#E8F5E9"
                                  : "#F3F4F6",
                                color: voter.isActive ? "#138808" : "#6B7280",
                              }}
                            >
                              {voter.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openEditVoterModal(voter)}
                                className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                                data-ocid={`admin.voters.edit.button.${idx + 1}`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setVoterToDelete(voter);
                                  setDeleteDialogOpen(true);
                                }}
                                className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                                data-ocid={`admin.voters.delete.button.${idx + 1}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* APPLICATIONS TAB */}
        <TabsContent value="applications">
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg" style={{ color: "#0D1B5A" }}>
                  Voter Applications
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void loadApplications()}
                  disabled={loadingApps}
                  className="border-border"
                  data-ocid="admin.applications.refresh.button"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loadingApps ? "animate-spin" : ""}`}
                  />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {loadingApps ? (
                <div
                  className="flex items-center justify-center p-12"
                  data-ocid="admin.applications.loading_state"
                >
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : applications.length === 0 ? (
                <div
                  className="text-center p-12 text-muted-foreground"
                  data-ocid="admin.applications.empty_state"
                >
                  No applications found
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table data-ocid="admin.applications.table">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ref. No</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Aadhaar</TableHead>
                        <TableHead>City</TableHead>
                        <TableHead>State</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Submitted</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {applications.map((app, idx) => (
                        <TableRow
                          key={app.id.toString()}
                          data-ocid={`admin.applications.row.item.${idx + 1}`}
                        >
                          <TableCell className="font-mono text-xs font-medium">
                            {app.referenceNumber}
                          </TableCell>
                          <TableCell className="font-medium">
                            {app.fullName}
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {app.aadhaarNumber.slice(0, 4)}****
                            {app.aadhaarNumber.slice(-4)}
                          </TableCell>
                          <TableCell>{app.city}</TableCell>
                          <TableCell>{app.state}</TableCell>
                          <TableCell>{getStatusBadge(app.status)}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {new Date(
                              Number(app.submittedAt) / 1_000_000,
                            ).toLocaleDateString("en-IN")}
                          </TableCell>
                          <TableCell>
                            {app.status.toLowerCase() === "pending" && (
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  className="h-7 text-xs bg-primary text-primary-foreground hover:bg-primary/90 px-2"
                                  onClick={() => void handleApprove(app)}
                                  data-ocid={`admin.applications.approve.button.${idx + 1}`}
                                >
                                  <CheckCircle2 className="h-3 w-3 mr-1" />{" "}
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  className="h-7 text-xs px-2"
                                  onClick={() => void handleReject(app)}
                                  data-ocid={`admin.applications.reject.button.${idx + 1}`}
                                >
                                  <XCircle className="h-3 w-3 mr-1" /> Reject
                                </Button>
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* VOTING HISTORY TAB */}
        <TabsContent value="history">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Lookup History */}
            <Card className="shadow-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg" style={{ color: "#0D1B5A" }}>
                  View Voting History
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Voter ID"
                    value={historyVoterId}
                    onChange={(e) => setHistoryVoterId(e.target.value)}
                    data-ocid="admin.history.voter_id.input"
                  />
                  <Button
                    onClick={() => void loadVotingHistory(historyVoterId)}
                    disabled={loadingHistory || !historyVoterId}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    data-ocid="admin.history.search.button"
                  >
                    {loadingHistory ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <History className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                {votingHistory.length === 0 && !loadingHistory && (
                  <p
                    className="text-sm text-muted-foreground text-center py-6"
                    data-ocid="admin.history.empty_state"
                  >
                    Enter a Voter ID to view history
                  </p>
                )}

                {loadingHistory && (
                  <div
                    className="flex justify-center py-6"
                    data-ocid="admin.history.loading_state"
                  >
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  </div>
                )}

                {votingHistory.length > 0 && (
                  <div className="space-y-2">
                    {votingHistory.map((h, idx) => (
                      <div
                        key={h.id.toString()}
                        className="p-3 rounded-lg border border-border text-sm"
                        data-ocid={`admin.history.item.${idx + 1}`}
                      >
                        <div className="font-medium">{h.electionName}</div>
                        <div className="text-xs text-muted-foreground">
                          {h.electionDate} &#x00B7; {h.constituency}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Add History */}
            <Card className="shadow-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg" style={{ color: "#0D1B5A" }}>
                  Add History Entry
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5">
                  <Label>Voter ID</Label>
                  <Input
                    type="number"
                    placeholder="Voter ID"
                    value={historyForm.voterId}
                    onChange={(e) =>
                      setHistoryForm((p) => ({ ...p, voterId: e.target.value }))
                    }
                    data-ocid="admin.add_history.voter_id.input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Election Name</Label>
                  <Input
                    placeholder="e.g. Lok Sabha General Election 2024"
                    value={historyForm.electionName}
                    onChange={(e) =>
                      setHistoryForm((p) => ({
                        ...p,
                        electionName: e.target.value,
                      }))
                    }
                    data-ocid="admin.add_history.election_name.input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Election Date</Label>
                  <Input
                    type="date"
                    value={historyForm.electionDate}
                    onChange={(e) =>
                      setHistoryForm((p) => ({
                        ...p,
                        electionDate: e.target.value,
                      }))
                    }
                    data-ocid="admin.add_history.date.input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Constituency</Label>
                  <Input
                    placeholder="e.g. Mumbai North"
                    value={historyForm.constituency}
                    onChange={(e) =>
                      setHistoryForm((p) => ({
                        ...p,
                        constituency: e.target.value,
                      }))
                    }
                    data-ocid="admin.add_history.constituency.input"
                  />
                </div>
                <Button
                  onClick={() => void handleAddHistory()}
                  disabled={historySubmitting}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  data-ocid="admin.add_history.submit.button"
                >
                  {historySubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Plus className="h-4 w-4 mr-2" />
                  )}
                  Add History Entry
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Voter Add/Edit Modal */}
      <Dialog open={voterModalOpen} onOpenChange={setVoterModalOpen}>
        <DialogContent
          className="max-w-2xl max-h-[90vh] overflow-y-auto"
          data-ocid="admin.voter_form.dialog"
        >
          <DialogHeader>
            <DialogTitle style={{ color: "#0D1B5A" }}>
              {editingVoter ? "Edit Voter" : "Add New Voter"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-1.5">
              <Label>Full Name *</Label>
              <Input
                value={voterForm.fullName}
                onChange={(e) => setVoterField("fullName", e.target.value)}
                placeholder="Full name"
                data-ocid="admin.voter_form.full_name.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Aadhaar Number *</Label>
              <Input
                value={voterForm.aadhaarNumber}
                onChange={(e) =>
                  setVoterField(
                    "aadhaarNumber",
                    e.target.value.replace(/\D/g, "").slice(0, 12),
                  )
                }
                placeholder="12-digit Aadhaar"
                data-ocid="admin.voter_form.aadhaar.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Date of Birth</Label>
              <Input
                type="date"
                value={voterForm.dateOfBirth}
                onChange={(e) => setVoterField("dateOfBirth", e.target.value)}
                data-ocid="admin.voter_form.dob.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Age</Label>
              <Input
                type="number"
                value={voterForm.age}
                onChange={(e) => setVoterField("age", e.target.value)}
                placeholder="Age"
                data-ocid="admin.voter_form.age.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Gender</Label>
              <Select
                value={voterForm.gender}
                onValueChange={(v) => setVoterField("gender", v)}
              >
                <SelectTrigger data-ocid="admin.voter_form.gender.select">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Mobile Number</Label>
              <Input
                value={voterForm.mobileNumber}
                onChange={(e) =>
                  setVoterField(
                    "mobileNumber",
                    e.target.value.replace(/\D/g, "").slice(0, 10),
                  )
                }
                placeholder="10-digit mobile"
                data-ocid="admin.voter_form.mobile.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>House No.</Label>
              <Input
                value={voterForm.houseNo}
                onChange={(e) => setVoterField("houseNo", e.target.value)}
                placeholder="House number"
                data-ocid="admin.voter_form.house_no.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Street</Label>
              <Input
                value={voterForm.street}
                onChange={(e) => setVoterField("street", e.target.value)}
                placeholder="Street / area"
                data-ocid="admin.voter_form.street.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>City</Label>
              <Input
                value={voterForm.city}
                onChange={(e) => setVoterField("city", e.target.value)}
                placeholder="City"
                data-ocid="admin.voter_form.city.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>State</Label>
              <Select
                value={voterForm.state}
                onValueChange={(v) => setVoterField("state", v)}
              >
                <SelectTrigger data-ocid="admin.voter_form.state.select">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent className="max-h-48">
                  {INDIAN_STATES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>PIN Code</Label>
              <Input
                value={voterForm.pinCode}
                onChange={(e) =>
                  setVoterField(
                    "pinCode",
                    e.target.value.replace(/\D/g, "").slice(0, 6),
                  )
                }
                placeholder="6-digit PIN"
                data-ocid="admin.voter_form.pin_code.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Family Group ID</Label>
              <Input
                value={voterForm.familyGroupId}
                onChange={(e) => setVoterField("familyGroupId", e.target.value)}
                placeholder="e.g. FG001"
                data-ocid="admin.voter_form.family_group.input"
              />
            </div>
            {editingVoter && (
              <div className="col-span-2 flex items-center gap-2">
                <Label className="text-sm">Status:</Label>
                <Button
                  type="button"
                  size="sm"
                  variant={voterForm.isActive ? "default" : "outline"}
                  onClick={() => setVoterField("isActive", !voterForm.isActive)}
                  className={
                    voterForm.isActive
                      ? "bg-primary text-primary-foreground"
                      : ""
                  }
                  data-ocid="admin.voter_form.status.toggle"
                >
                  {voterForm.isActive ? "Active" : "Inactive"}
                </Button>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setVoterModalOpen(false)}
              data-ocid="admin.voter_form.cancel.button"
            >
              Cancel
            </Button>
            <Button
              onClick={() => void handleVoterFormSubmit()}
              disabled={voterFormSubmitting}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="admin.voter_form.save.button"
            >
              {voterFormSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              {editingVoter ? "Save Changes" : "Add Voter"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent data-ocid="admin.delete_voter.dialog">
          <DialogHeader>
            <DialogTitle style={{ color: "#0D1B5A" }}>
              Delete Voter Record
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete the voter record for{" "}
            <strong>{voterToDelete?.fullName}</strong>? This action cannot be
            undone.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              data-ocid="admin.delete_voter.cancel.button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => void handleDeleteConfirm()}
              disabled={deleteSubmitting}
              data-ocid="admin.delete_voter.confirm.button"
            >
              {deleteSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
