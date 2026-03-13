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
import { Separator } from "@/components/ui/separator";
import { Toaster } from "@/components/ui/sonner";
import { AlertTriangle, Calculator, Car, FileText, MapPin } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useActor } from "./hooks/useActor";

// ─── District Data ───────────────────────────────────────────────────────────
const DISTRICTS: Record<string, string[]> = {
  "Tamil Nadu": [
    "Ariyalur",
    "Chengalpattu",
    "Chennai",
    "Coimbatore",
    "Cuddalore",
    "Dharmapuri",
    "Dindigul",
    "Erode",
    "Kallakurichi",
    "Kancheepuram",
    "Karur",
    "Krishnagiri",
    "Madurai",
    "Nagapattinam",
    "Namakkal",
    "Nilgiris",
    "Perambalur",
    "Pudukkottai",
    "Ramanathapuram",
    "Ranipet",
    "Salem",
    "Sivaganga",
    "Tenkasi",
    "Thanjavur",
    "Theni",
    "Thoothukudi",
    "Tiruchirappalli",
    "Tirunelveli",
    "Tirupathur",
    "Tiruppur",
    "Tiruvallur",
    "Tiruvannamalai",
    "Tiruvarur",
    "Vellore",
    "Viluppuram",
    "Virudhunagar",
  ],
  Kerala: [
    "Alappuzha",
    "Ernakulam",
    "Idukki",
    "Kannur",
    "Kasaragod",
    "Kollam",
    "Kottayam",
    "Kozhikode",
    "Malappuram",
    "Palakkad",
    "Pathanamthitta",
    "Thiruvananthapuram",
    "Thrissur",
    "Wayanad",
  ],
  Karnataka: [
    "Bagalkot",
    "Ballari",
    "Belagavi",
    "Bengaluru Rural",
    "Bengaluru Urban",
    "Bidar",
    "Chamarajanagar",
    "Chikkaballapur",
    "Chikkamagaluru",
    "Chitradurga",
    "Dakshina Kannada",
    "Davangere",
    "Dharwad",
    "Gadag",
    "Hassan",
    "Haveri",
    "Kalaburagi",
    "Kodagu",
    "Kolar",
    "Koppal",
    "Mandya",
    "Mysuru",
    "Raichur",
    "Ramanagara",
    "Shivamogga",
    "Tumakuru",
    "Udupi",
    "Uttara Kannada",
    "Vijayanagara",
    "Vijayapura",
    "Yadgir",
  ],
  "Andhra Pradesh": [
    "Alluri Sitharama Raju",
    "Anakapalli",
    "Anantapur",
    "Annamayya",
    "Bapatla",
    "Chittoor",
    "East Godavari",
    "Eluru",
    "Guntur",
    "Kakinada",
    "Konaseema",
    "Krishna",
    "Kurnool",
    "Manyam",
    "NTR",
    "Nandyal",
    "Nellore",
    "Palnadu",
    "Prakasam",
    "Sri Balaji",
    "Sri Sathya Sai",
    "Srikakulam",
    "Tirupati",
    "Visakhapatnam",
    "Vizianagaram",
    "West Godavari",
    "YSR Kadapa",
  ],
  Telangana: [
    "Adilabad",
    "Bhadradri Kothagudem",
    "Hanumakonda",
    "Hyderabad",
    "Jagtial",
    "Jangaon",
    "Jayashankar Bhupalpally",
    "Jogulamba Gadwal",
    "Kamareddy",
    "Karimnagar",
    "Khammam",
    "Kumuram Bheem",
    "Mahabubabad",
    "Mahbubnagar",
    "Mancherial",
    "Medak",
    "Medchal-Malkajgiri",
    "Mulugu",
    "Nagarkurnool",
    "Nalgonda",
    "Narayanpet",
    "Nirmal",
    "Nizamabad",
    "Peddapalli",
    "Rajanna Sircilla",
    "Rangareddy",
    "Sangareddy",
    "Siddipet",
    "Suryapet",
    "Vikarabad",
    "Wanaparthy",
    "Warangal",
    "Yadadri Bhuvanagiri",
  ],
};

// ─── Pricing ─────────────────────────────────────────────────────────────────
const PRICING: Record<
  string,
  { perKm: number; dailyRental: number; foodAllowance: number }
> = {
  Sedan: { perKm: 13, dailyRental: 1500, foodAllowance: 300 },
  Hatchback: { perKm: 12, dailyRental: 1500, foodAllowance: 300 },
  "Ertiga / Similar": { perKm: 16, dailyRental: 2000, foodAllowance: 300 },
  Innova: { perKm: 17, dailyRental: 3000, foodAllowance: 300 },
  "Innova Crysta": { perKm: 25, dailyRental: 3000, foodAllowance: 300 },
};

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  }).format(amount);
}

function generateId(): string {
  return `calc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

interface CalculationResult {
  kmCharge: number;
  dailyRentalTotal: number;
  foodAllowanceTotal: number;
  grandTotal: number;
}

export default function App() {
  const { actor } = useActor();

  const [carType, setCarType] = useState("");
  const [startPoint, setStartPoint] = useState("");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [days, setDays] = useState("");
  const [kilometers, setKilometers] = useState("");
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const printRef = useRef<HTMLDivElement>(null);

  const handleStateChange = (val: string) => {
    setState(val);
    setDistrict("");
  };

  const handleCalculate = async () => {
    if (
      !carType ||
      !startPoint ||
      !state ||
      !district ||
      !days ||
      !kilometers
    ) {
      toast.error("Please fill in all fields before calculating.");
      return;
    }
    const daysNum = Number.parseInt(days, 10);
    const kmNum = Number.parseInt(kilometers, 10);
    if (daysNum < 1 || kmNum < 1) {
      toast.error("Days and kilometers must be at least 1.");
      return;
    }
    const pricing = PRICING[carType];
    const kmCharge = kmNum * pricing.perKm;
    const dailyRentalTotal = daysNum * pricing.dailyRental;
    const foodAllowanceTotal = daysNum * pricing.foodAllowance;
    const grandTotal = kmCharge + dailyRentalTotal + foodAllowanceTotal;
    const calcResult: CalculationResult = {
      kmCharge,
      dailyRentalTotal,
      foodAllowanceTotal,
      grandTotal,
    };
    setResult(calcResult);

    if (actor) {
      setIsSaving(true);
      try {
        await actor.saveCalculation(
          generateId(),
          carType,
          startPoint,
          state,
          district,
          BigInt(daysNum),
          BigInt(kmNum),
          BigInt(grandTotal),
        );
        toast.success("Calculation saved successfully!");
      } catch (err) {
        console.error("Save failed:", err);
        toast.error("Could not save to backend, but calculation is shown.");
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleDownloadPDF = () => {
    if (!result) return;
    window.print();
  };

  const districts = state ? (DISTRICTS[state] ?? []) : [];

  return (
    <div className="min-h-screen bg-background">
      <Toaster richColors />

      {/* ── Header ── */}
      <header className="no-print bg-primary text-primary-foreground shadow-elevated">
        <div className="container max-w-4xl mx-auto px-4 py-5 flex items-center gap-4">
          <img
            src="/assets/uploads/Untitled-1.png"
            alt="Destiny Cabs & Travels logo"
            className="h-16 w-16 object-contain rounded-md bg-white p-1"
          />
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight">
              Destiny Cabs
            </h1>
            <p className="text-primary-foreground/70 text-sm mt-0.5">
              South India Travel Cost Estimator
            </p>
          </div>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="container max-w-4xl mx-auto px-4 py-8 no-print">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Car Type */}
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Car className="w-4 h-4 text-accent" />
                Car Type
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={carType} onValueChange={setCarType}>
                <SelectTrigger data-ocid="car_type.select" className="w-full">
                  <SelectValue placeholder="Select car type" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(PRICING).map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {carType && (
                <div className="mt-3 p-3 bg-secondary rounded-md text-sm text-muted-foreground space-y-1">
                  <div className="flex justify-between">
                    <span>Per KM</span>
                    <span className="font-semibold text-foreground">
                      ₹{PRICING[carType].perKm}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Daily Rental</span>
                    <span className="font-semibold text-foreground">
                      {formatINR(PRICING[carType].dailyRental)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Food Allowance/day</span>
                    <span className="font-semibold text-foreground">
                      {formatINR(PRICING[carType].foodAllowance)}
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Starting Point */}
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="w-4 h-4 text-accent" />
                Starting Point
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={startPoint} onValueChange={setStartPoint}>
                <SelectTrigger
                  data-ocid="start_point.select"
                  className="w-full"
                >
                  <SelectValue placeholder="Select starting point" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Madurai Airport">
                    Madurai Airport
                  </SelectItem>
                  <SelectItem value="Pickup in Madurai Location">
                    Pickup in Madurai Location
                  </SelectItem>
                  <SelectItem value="Pickup in Madurai Railway Station">
                    Pickup in Madurai Railway Station
                  </SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* State */}
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="w-4 h-4 text-accent" />
                State
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={state} onValueChange={handleStateChange}>
                <SelectTrigger data-ocid="state.select" className="w-full">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(DISTRICTS).map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* District */}
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="w-4 h-4 text-accent" />
                District
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select
                value={district}
                onValueChange={setDistrict}
                disabled={!state}
              >
                <SelectTrigger data-ocid="district.select" className="w-full">
                  <SelectValue
                    placeholder={
                      state ? "Select district" : "Select state first"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {districts.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Days */}
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Calculator className="w-4 h-4 text-accent" />
                Number of Days
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Label htmlFor="days" className="sr-only">
                Number of Days
              </Label>
              <Input
                id="days"
                data-ocid="days.input"
                type="number"
                min={1}
                placeholder="e.g. 3"
                value={days}
                onChange={(e) => setDays(e.target.value)}
              />
            </CardContent>
          </Card>

          {/* Kilometers */}
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Calculator className="w-4 h-4 text-accent" />
                Total Kilometers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Label htmlFor="km" className="sr-only">
                Total Kilometers
              </Label>
              <Input
                id="km"
                data-ocid="kilometers.input"
                type="number"
                min={1}
                placeholder="e.g. 450"
                value={kilometers}
                onChange={(e) => setKilometers(e.target.value)}
              />
            </CardContent>
          </Card>
        </div>

        {/* Notice */}
        <div className="mt-6 flex items-start gap-2 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-800">
          <AlertTriangle className="w-5 h-5 mt-0.5 flex-shrink-0 text-amber-500" />
          <p className="text-sm font-medium">
            <strong>Note:</strong> Toll and parking charges are not included in
            this calculation.
          </p>
        </div>

        {/* Calculate Button */}
        <div className="mt-6 flex justify-center">
          <Button
            data-ocid="calculate.primary_button"
            size="lg"
            onClick={handleCalculate}
            disabled={isSaving}
            className="px-10 font-semibold text-base bg-primary hover:bg-primary/90"
          >
            <Calculator className="w-5 h-5 mr-2" />
            {isSaving ? "Saving..." : "Calculate Cost"}
          </Button>
        </div>

        {/* ── Result ── */}
        {result && (
          <Card className="mt-8 shadow-elevated border-primary/20 animate-fade-up">
            <CardHeader>
              <CardTitle className="font-display text-xl text-primary">
                Cost Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-y-3 text-sm">
                <div className="text-muted-foreground">Car Type</div>
                <div className="font-semibold text-right">{carType}</div>
                <div className="text-muted-foreground">Starting Point</div>
                <div className="font-semibold text-right">{startPoint}</div>
                <div className="text-muted-foreground">Destination</div>
                <div className="font-semibold text-right">
                  {district}, {state}
                </div>
                <div className="text-muted-foreground">Duration</div>
                <div className="font-semibold text-right">
                  {days} day{Number.parseInt(days) > 1 ? "s" : ""}
                </div>
                <div className="text-muted-foreground">Total Distance</div>
                <div className="font-semibold text-right">{kilometers} km</div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-y-3 text-sm">
                <div className="text-muted-foreground">
                  KM Charge ({kilometers} km × ₹{PRICING[carType].perKm}/km)
                </div>
                <div className="font-semibold text-right">
                  {formatINR(result.kmCharge)}
                </div>
                <div className="text-muted-foreground">
                  Daily Rental ({days} day{Number.parseInt(days) > 1 ? "s" : ""}{" "}
                  × {formatINR(PRICING[carType].dailyRental)}/day)
                </div>
                <div className="font-semibold text-right">
                  {formatINR(result.dailyRentalTotal)}
                </div>
                <div className="text-muted-foreground">
                  Food Allowance ({days} day
                  {Number.parseInt(days) > 1 ? "s" : ""} × ₹
                  {PRICING[carType].foodAllowance}/day)
                </div>
                <div className="font-semibold text-right">
                  {formatINR(result.foodAllowanceTotal)}
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold text-primary">
                  Grand Total
                </span>
                <span className="font-display text-2xl font-bold text-accent">
                  {formatINR(result.grandTotal)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground italic mt-1">
                * Toll and parking charges are not included.
              </p>
              <div className="pt-2">
                <Button
                  data-ocid="pdf.primary_button"
                  variant="outline"
                  onClick={handleDownloadPDF}
                  className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Download / Print as PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* ── Print Area ── */}
      <div ref={printRef} className="print-only print-area">
        <div
          style={{
            fontFamily: "Georgia, serif",
            maxWidth: "700px",
            margin: "0 auto",
            padding: "32px",
          }}
        >
          <div
            style={{
              textAlign: "center",
              marginBottom: "24px",
              borderBottom: "2px solid #1e1e3c",
              paddingBottom: "16px",
            }}
          >
            <img
              src="/assets/uploads/Untitled-1.png"
              alt="Destiny Cabs & Travels"
              style={{
                height: "90px",
                width: "90px",
                objectFit: "contain",
                margin: "0 auto 8px",
                display: "block",
              }}
            />
            <h1
              style={{
                fontSize: "28px",
                fontWeight: "bold",
                color: "#1e1e3c",
                marginBottom: "4px",
              }}
            >
              Destiny Cabs
            </h1>
            <p style={{ fontSize: "13px", color: "#666" }}>
              South India Travel Cost Estimator
            </p>
          </div>

          <h2
            style={{
              fontSize: "18px",
              fontWeight: "bold",
              marginBottom: "16px",
              color: "#1e1e3c",
            }}
          >
            Travel Cost Summary
          </h2>

          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginBottom: "24px",
              fontSize: "13px",
            }}
          >
            <tbody>
              {[
                ["Car Type", carType],
                ["Starting Point", startPoint],
                ["State", state],
                ["District", district],
                [
                  "Number of Days",
                  `${days} day${Number.parseInt(days) > 1 ? "s" : ""}`,
                ],
                ["Total Kilometers", `${kilometers} km`],
              ].map(([label, value], i) => (
                <tr
                  key={label}
                  style={{ background: i % 2 === 0 ? "#f5f5f0" : "white" }}
                >
                  <td
                    style={{
                      padding: "8px 12px",
                      fontWeight: "600",
                      color: "#444",
                      width: "50%",
                    }}
                  >
                    {label}
                  </td>
                  <td style={{ padding: "8px 12px", color: "#1e1e3c" }}>
                    {value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2
            style={{
              fontSize: "16px",
              fontWeight: "bold",
              marginBottom: "12px",
              color: "#1e1e3c",
            }}
          >
            Cost Breakdown
          </h2>

          {result && (
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "13px",
              }}
            >
              <thead>
                <tr style={{ background: "#1e1e3c", color: "white" }}>
                  <th style={{ padding: "10px 12px", textAlign: "left" }}>
                    Description
                  </th>
                  <th style={{ padding: "10px 12px", textAlign: "right" }}>
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ background: "#f5f5f0" }}>
                  <td style={{ padding: "8px 12px" }}>
                    KM Charge ({kilometers} km × ₹
                    {carType ? PRICING[carType].perKm : 0}/km)
                  </td>
                  <td
                    style={{
                      padding: "8px 12px",
                      textAlign: "right",
                      fontWeight: "600",
                    }}
                  >
                    {formatINR(result.kmCharge)}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "8px 12px" }}>
                    Daily Rental ({days} days ×{" "}
                    {carType ? formatINR(PRICING[carType].dailyRental) : "₹0"}
                    /day)
                  </td>
                  <td
                    style={{
                      padding: "8px 12px",
                      textAlign: "right",
                      fontWeight: "600",
                    }}
                  >
                    {formatINR(result.dailyRentalTotal)}
                  </td>
                </tr>
                <tr style={{ background: "#f5f5f0" }}>
                  <td style={{ padding: "8px 12px" }}>
                    Food Allowance ({days} days × ₹
                    {carType ? PRICING[carType].foodAllowance : 0}/day)
                  </td>
                  <td
                    style={{
                      padding: "8px 12px",
                      textAlign: "right",
                      fontWeight: "600",
                    }}
                  >
                    {formatINR(result.foodAllowanceTotal)}
                  </td>
                </tr>
                <tr style={{ background: "#1e1e3c", color: "white" }}>
                  <td
                    style={{
                      padding: "10px 12px",
                      fontWeight: "bold",
                      fontSize: "15px",
                    }}
                  >
                    Grand Total
                  </td>
                  <td
                    style={{
                      padding: "10px 12px",
                      textAlign: "right",
                      fontWeight: "bold",
                      fontSize: "15px",
                    }}
                  >
                    {formatINR(result.grandTotal)}
                  </td>
                </tr>
              </tbody>
            </table>
          )}

          <div
            style={{
              marginTop: "24px",
              padding: "12px 16px",
              background: "#fff8e1",
              border: "1px solid #f0c040",
              borderRadius: "6px",
            }}
          >
            <p
              style={{
                fontSize: "12px",
                color: "#7a6000",
                fontWeight: "600",
                margin: 0,
              }}
            >
              ⚠️ Note: Toll and parking charges are not included in this
              calculation.
            </p>
          </div>

          <div
            style={{
              marginTop: "32px",
              paddingTop: "16px",
              borderTop: "1px solid #ddd",
              textAlign: "center",
              fontSize: "11px",
              color: "#999",
            }}
          >
            © {new Date().getFullYear()} Destiny Cabs & Travels. Built with love
            using caffeine.ai
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <footer className="no-print mt-12 border-t border-border py-6">
        <div className="container max-w-4xl mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Destiny Cabs & Travels. Built with ❤️
            using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
