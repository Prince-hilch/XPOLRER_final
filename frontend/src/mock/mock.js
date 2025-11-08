// Mock data for Project Nova landing (frontend-only)
export const liveMetrics = {
  scans: 250000,
  lives: 5200000,
  early: 89
};

export const modules = [
  {
    key: "eye",
    title: "Eye Health Diagnostics",
    accuracy: 94,
    time: 2,
    detections: ["Conjunctivitis","Cataracts","Diabetic retinopathy","Eye strain"],
    sample: "Detected early diabetic retinopathy from fundus photo",
    icon: "eye"
  },
  {
    key: "oral",
    title: "Oral Health Analysis",
    accuracy: 89,
    time: 3,
    detections: ["Cavities","Gum disease","Ulcers","Infections"],
    sample: "Identified cavity progression with tooth diagram overlay",
    icon: "smile"
  },
  {
    key: "mental",
    title: "Mental Wellness Companion",
    improvement: 78,
    detections: ["Anxiety","Depression","Burnout","Stress patterns"],
    sample: "Conversational preview with supportive prompts",
    icon: "brain"
  },
  {
    key: "derm",
    title: "Dermatology Scanner",
    accuracy: 91,
    time: 2,
    detections: ["Rashes","Acne","Eczema","Fungal","Pigmentation"],
    sample: "Melanoma warning signs flagged with severity indicator",
    icon: "skin"
  },
  {
    key: "general",
    title: "General & Sensitive Diagnostics",
    users: 10000,
    detections: ["Reproductive health","Stigmatized conditions","General symptoms"],
    sample: "Anonymous PCOS assessment with guidance",
    icon: "heart"
  }
];

export const scansOverTime = Array.from({ length: 12 }, (_, i) => ({
  month: new Date(2024, i, 1).toLocaleString("en-US", { month: "short" }),
  scans: Math.round(800 + i * 150 + Math.random() * 120)
}));

export const accuracyRadar = [
  { subject: "Eye", A: 94 },
  { subject: "Oral", A: 89 },
  { subject: "Mental", A: 82 },
  { subject: "Derm", A: 91 },
  { subject: "General", A: 87 }
];

export const regionUsers = [
  { region: "Asia", users: 4200 },
  { region: "Africa", users: 2800 },
  { region: "Americas", users: 3600 },
  { region: "Europe", users: 3300 }
];

export const savingsArea = Array.from({ length: 8 }, (_, i) => ({
  week: `W${i + 1}`,
  time: 8 + i * 6 + Math.round(Math.random() * 3),
  cost: 40 + i * 30 + Math.round(Math.random() * 10)
}));

export const simulatorConditions = [
  "Eye infection","Tooth cavity","Anxiety","Skin rash","PCOS risk","General fever","Ear infection","Asthma","Diabetes check","Hypertension","Migraine","Allergy","Arthritis","Malaria suspicion","UTI"
];
