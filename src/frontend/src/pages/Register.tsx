import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Loader2,
  Search,
  Upload,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useBackend } from "../hooks/useBackend";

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
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli",
  "Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

interface FormData {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  aadhaarNumber: string;
  houseNo: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  mobileNumber: string;
  photoUrl: string;
}

interface FormErrors {
  fullName?: string;
  dateOfBirth?: string;
  gender?: string;
  aadhaarNumber?: string;
  houseNo?: string;
  street?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  mobileNumber?: string;
}

const EMPTY_FORM: FormData = {
  fullName: "",
  dateOfBirth: "",
  gender: "",
  aadhaarNumber: "",
  houseNo: "",
  street: "",
  city: "",
  state: "",
  pinCode: "",
  mobileNumber: "",
  photoUrl: "",
};

export default function Register() {
  const navigate = useNavigate();
  const { actor } = useBackend();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const photoInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormData>({ ...EMPTY_FORM });

  const setField = (key: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const getMinDOB = () => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 18);
    return d.toISOString().split("T")[0];
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    } else if (form.fullName.trim().length < 3) {
      newErrors.fullName = "Full name must be at least 3 characters";
    }

    if (!form.dateOfBirth) {
      newErrors.dateOfBirth = "Date of birth is required";
    } else {
      const dob = new Date(form.dateOfBirth);
      const minDate = new Date(getMinDOB());
      if (dob > minDate) {
        newErrors.dateOfBirth = "You must be at least 18 years old to register";
      }
    }

    if (!form.gender) {
      newErrors.gender = "Gender is required";
    }

    if (!form.aadhaarNumber) {
      newErrors.aadhaarNumber = "Aadhaar number is required";
    } else if (!/^\d{12}$/.test(form.aadhaarNumber)) {
      newErrors.aadhaarNumber = "Aadhaar must be exactly 12 digits";
    }

    if (!form.houseNo.trim()) {
      newErrors.houseNo = "House number is required";
    }
    if (!form.street.trim()) {
      newErrors.street = "Street / area is required";
    }
    if (!form.city.trim()) {
      newErrors.city = "City is required";
    }
    if (!form.state) {
      newErrors.state = "State is required";
    }

    if (!form.pinCode) {
      newErrors.pinCode = "PIN code is required";
    } else if (!/^\d{6}$/.test(form.pinCode)) {
      newErrors.pinCode = "PIN code must be exactly 6 digits";
    }

    if (!form.mobileNumber) {
      newErrors.mobileNumber = "Mobile number is required";
    } else if (!/^\d{10}$/.test(form.mobileNumber)) {
      newErrors.mobileNumber = "Mobile number must be exactly 10 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPhotoPreview(result);
      setField("photoUrl", result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please fix the errors before submitting");
      return;
    }
    if (!actor) {
      toast.error("Backend not ready, please try again.");
      return;
    }
    setSubmitting(true);
    try {
      const refNum = await actor.submitApplication(
        form.fullName.trim(),
        form.dateOfBirth,
        form.gender,
        form.aadhaarNumber,
        form.houseNo.trim(),
        form.street.trim(),
        form.city.trim(),
        form.state,
        form.pinCode,
        form.mobileNumber,
        form.photoUrl || "",
      );
      setReferenceNumber(refNum);
      setSubmitted(true);
      toast.success("Application submitted successfully!");
    } catch {
      toast.error("Failed to submit application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyRef = () => {
    navigator.clipboard.writeText(referenceNumber).then(() => {
      toast.success("Reference number copied!");
    });
  };

  const handleReset = () => {
    setSubmitted(false);
    setForm({ ...EMPTY_FORM });
    setPhotoPreview("");
    setErrors({});
    if (photoInputRef.current) photoInputRef.current.value = "";
  };

  if (submitted) {
    return (
      <div className="w-full px-4 py-8 sm:max-w-2xl sm:mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <Card
            className="shadow-card border-border overflow-hidden"
            data-ocid="register.success_state"
          >
            {/* Tricolor header strip */}
            <div
              className="h-2"
              style={{
                background:
                  "linear-gradient(90deg, #FF9933 0%, #FF9933 33%, #FFFFFF 33%, #FFFFFF 66%, #138808 66%, #138808 100%)",
              }}
            />
            <CardContent className="p-10 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                className="w-20 h-20 rounded-full mx-auto mb-5 flex items-center justify-center"
                style={{ backgroundColor: "#E8F5E9" }}
              >
                <CheckCircle2
                  className="h-10 w-10"
                  style={{ color: "#138808" }}
                />
              </motion.div>

              <h2
                className="text-2xl font-bold mb-2"
                style={{ color: "#0D1B5A" }}
              >
                Application Submitted Successfully!
              </h2>
              <p className="text-muted-foreground mb-6">
                Your voter ID application has been received and is under review
                by the Election Commission of India.
              </p>

              {/* Reference Number Box */}
              <div
                className="inline-block w-full max-w-xs px-6 py-4 rounded-xl mb-4"
                style={{
                  backgroundColor: "#E8F5E9",
                  border: "2px dashed #138808",
                }}
              >
                <p className="text-xs text-muted-foreground mb-1">
                  Application Reference Number
                </p>
                <p
                  className="text-2xl font-bold tracking-widest font-mono mb-2"
                  style={{ color: "#138808" }}
                >
                  {referenceNumber}
                </p>
                <button
                  type="button"
                  onClick={handleCopyRef}
                  className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline"
                  data-ocid="register.copy_ref.button"
                >
                  <Copy className="h-3 w-3" />
                  Copy reference number
                </button>
              </div>

              <div
                className="p-3 rounded-lg text-xs text-left mb-6"
                style={{
                  backgroundColor: "#FFF8F0",
                  borderLeft: "3px solid #FF9933",
                }}
              >
                <p className="font-semibold" style={{ color: "#92400E" }}>
                  Important: Keep this reference number safe
                </p>
                <p className="text-muted-foreground mt-0.5">
                  Use it to track your application status on the home page.
                  Verification typically takes 7–14 working days.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <Button
                  variant="outline"
                  onClick={() =>
                    navigate({
                      to: "/",
                      search: { trackRef: referenceNumber } as Record<
                        string,
                        string
                      >,
                    })
                  }
                  className="flex items-center gap-2 border-primary text-primary hover:bg-secondary"
                  data-ocid="register.track_application.button"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  Track Your Application
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate({ to: "/" })}
                  className="border-border text-foreground hover:bg-muted"
                  data-ocid="register.go_home.button"
                >
                  Back to Home
                </Button>
                <Button
                  onClick={handleReset}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-ocid="register.new_application.button"
                >
                  Apply for Another
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 py-6 sm:max-w-3xl sm:mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <button
          type="button"
          onClick={() => navigate({ to: "/" })}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-3 transition-colors"
          data-ocid="register.back.button"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </button>
        <h1 className="text-2xl font-bold" style={{ color: "#0D1B5A" }}>
          Voter Registration Application
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Fill in all required details to apply for your Voter ID card. Fields
          marked with * are mandatory.
        </p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} noValidate>
        <div className="space-y-6">
          {/* Personal Details */}
          <Card
            className="shadow-card border-border"
            data-ocid="register.personal.section"
          >
            <CardHeader className="pb-3">
              <CardTitle
                className="text-base flex items-center gap-2"
                style={{ color: "#0D1B5A" }}
              >
                <span
                  className="w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center"
                  style={{ backgroundColor: "#138808" }}
                >
                  1
                </span>
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    placeholder="As per Aadhaar card (min 3 chars)"
                    value={form.fullName}
                    onChange={(e) => setField("fullName", e.target.value)}
                    className={errors.fullName ? "border-destructive" : ""}
                    data-ocid="register.full_name.input"
                  />
                  {errors.fullName && (
                    <p
                      className="text-destructive text-xs"
                      data-ocid="register.full_name.error_state"
                    >
                      {errors.fullName}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(e) => setField("dateOfBirth", e.target.value)}
                    max={getMinDOB()}
                    className={errors.dateOfBirth ? "border-destructive" : ""}
                    data-ocid="register.dob.input"
                  />
                  {errors.dateOfBirth && (
                    <p
                      className="text-destructive text-xs"
                      data-ocid="register.dob.error_state"
                    >
                      {errors.dateOfBirth}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="gender">Gender *</Label>
                  <Select
                    value={form.gender}
                    onValueChange={(v) => setField("gender", v)}
                  >
                    <SelectTrigger
                      id="gender"
                      className={errors.gender ? "border-destructive" : ""}
                      data-ocid="register.gender.select"
                    >
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">
                        Other / Prefer not to say
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.gender && (
                    <p
                      className="text-destructive text-xs"
                      data-ocid="register.gender.error_state"
                    >
                      {errors.gender}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="aadhaarNumber">Aadhaar Number *</Label>
                  <Input
                    id="aadhaarNumber"
                    inputMode="numeric"
                    placeholder="12-digit Aadhaar number"
                    value={form.aadhaarNumber}
                    onChange={(e) =>
                      setField(
                        "aadhaarNumber",
                        e.target.value.replace(/\D/g, "").slice(0, 12),
                      )
                    }
                    maxLength={12}
                    className={errors.aadhaarNumber ? "border-destructive" : ""}
                    data-ocid="register.aadhaar.input"
                  />
                  {errors.aadhaarNumber && (
                    <p
                      className="text-destructive text-xs"
                      data-ocid="register.aadhaar.error_state"
                    >
                      {errors.aadhaarNumber}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="mobileNumber">Mobile Number *</Label>
                  <Input
                    id="mobileNumber"
                    inputMode="tel"
                    placeholder="10-digit mobile number"
                    value={form.mobileNumber}
                    onChange={(e) =>
                      setField(
                        "mobileNumber",
                        e.target.value.replace(/\D/g, "").slice(0, 10),
                      )
                    }
                    maxLength={10}
                    className={errors.mobileNumber ? "border-destructive" : ""}
                    data-ocid="register.mobile.input"
                  />
                  {errors.mobileNumber && (
                    <p
                      className="text-destructive text-xs"
                      data-ocid="register.mobile.error_state"
                    >
                      {errors.mobileNumber}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Address */}
          <Card
            className="shadow-card border-border"
            data-ocid="register.address.section"
          >
            <CardHeader className="pb-3">
              <CardTitle
                className="text-base flex items-center gap-2"
                style={{ color: "#0D1B5A" }}
              >
                <span
                  className="w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center"
                  style={{ backgroundColor: "#138808" }}
                >
                  2
                </span>
                Address Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="houseNo">House / Flat No. *</Label>
                  <Input
                    id="houseNo"
                    placeholder="e.g. A-102"
                    value={form.houseNo}
                    onChange={(e) => setField("houseNo", e.target.value)}
                    className={errors.houseNo ? "border-destructive" : ""}
                    data-ocid="register.house_no.input"
                  />
                  {errors.houseNo && (
                    <p
                      className="text-destructive text-xs"
                      data-ocid="register.house_no.error_state"
                    >
                      {errors.houseNo}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="street">Street / Area *</Label>
                  <Input
                    id="street"
                    placeholder="Street, locality or area"
                    value={form.street}
                    onChange={(e) => setField("street", e.target.value)}
                    className={errors.street ? "border-destructive" : ""}
                    data-ocid="register.street.input"
                  />
                  {errors.street && (
                    <p
                      className="text-destructive text-xs"
                      data-ocid="register.street.error_state"
                    >
                      {errors.street}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="city">City / Town *</Label>
                  <Input
                    id="city"
                    placeholder="City or town"
                    value={form.city}
                    onChange={(e) => setField("city", e.target.value)}
                    className={errors.city ? "border-destructive" : ""}
                    data-ocid="register.city.input"
                  />
                  {errors.city && (
                    <p
                      className="text-destructive text-xs"
                      data-ocid="register.city.error_state"
                    >
                      {errors.city}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="state">State / UT *</Label>
                  <Select
                    value={form.state}
                    onValueChange={(v) => setField("state", v)}
                  >
                    <SelectTrigger
                      id="state"
                      className={errors.state ? "border-destructive" : ""}
                      data-ocid="register.state.select"
                    >
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {INDIAN_STATES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.state && (
                    <p
                      className="text-destructive text-xs"
                      data-ocid="register.state.error_state"
                    >
                      {errors.state}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pinCode">PIN Code *</Label>
                  <Input
                    id="pinCode"
                    inputMode="numeric"
                    placeholder="6-digit PIN code"
                    value={form.pinCode}
                    onChange={(e) =>
                      setField(
                        "pinCode",
                        e.target.value.replace(/\D/g, "").slice(0, 6),
                      )
                    }
                    maxLength={6}
                    className={errors.pinCode ? "border-destructive" : ""}
                    data-ocid="register.pin_code.input"
                  />
                  {errors.pinCode && (
                    <p
                      className="text-destructive text-xs"
                      data-ocid="register.pin_code.error_state"
                    >
                      {errors.pinCode}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Photo Upload */}
          <Card
            className="shadow-card border-border"
            data-ocid="register.photo.section"
          >
            <CardHeader className="pb-3">
              <CardTitle
                className="text-base flex items-center gap-2"
                style={{ color: "#0D1B5A" }}
              >
                <span
                  className="w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center"
                  style={{ backgroundColor: "#138808" }}
                >
                  3
                </span>
                Photograph{" "}
                <span className="text-muted-foreground text-xs font-normal">
                  (Optional)
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-4">
                <div
                  className="w-24 h-28 rounded-lg border-2 border-dashed border-border flex items-center justify-center overflow-hidden flex-shrink-0"
                  style={{ backgroundColor: "#F9FAFB" }}
                >
                  {photoPreview ? (
                    <img
                      src={photoPreview}
                      alt="Passport photograph"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="h-8 w-8 text-muted-foreground/50" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium mb-1">
                    Upload Passport Photograph
                  </p>
                  <p className="text-xs text-muted-foreground mb-3">
                    JPG or PNG. Max 2MB. Must be a recent colour photograph
                    against white background.
                  </p>
                  <Label
                    htmlFor="photoUpload"
                    className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-white hover:bg-muted text-sm font-medium transition-colors"
                    data-ocid="register.photo.upload_button"
                  >
                    <Upload className="h-4 w-4" />
                    {photoPreview ? "Change Photograph" : "Choose Photograph"}
                  </Label>
                  <input
                    ref={photoInputRef}
                    id="photoUpload"
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                  {photoPreview && (
                    <p className="text-xs text-green-700 mt-2 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Photo selected
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Declaration */}
          <Card
            className="shadow-card border-border"
            style={{ borderLeft: "3px solid #FF9933" }}
          >
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">
                  Declaration:{" "}
                </span>
                I hereby declare that the information provided is true, correct
                and complete to the best of my knowledge and belief. I am an
                Indian citizen and am eligible to be included in the Electoral
                Roll of the constituency.
              </p>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex flex-col sm:flex-row gap-3 pb-8">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate({ to: "/" })}
              className="flex-1 border-border"
              data-ocid="register.cancel.button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold h-12 text-base"
              data-ocid="register.submit.button"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Submitting Application...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Submit Application
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
