import type { VoterLookupResult, VotingHistory } from "../backend.d";

// Simple deterministic hash from a string -> number
function hashStr(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return Math.abs(hash >>> 0);
}

// Seeded pseudo-random number generator (LCG)
function makePrng(seed: number) {
  let s = seed;
  return function next(max: number): number {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return Math.abs(s) % max;
  };
}

const FIRST_NAMES_MALE = [
  "Aarav",
  "Aditya",
  "Ajay",
  "Amit",
  "Arjun",
  "Ashok",
  "Deepak",
  "Dhruv",
  "Gaurav",
  "Govind",
  "Harish",
  "Hemant",
  "Karan",
  "Krishna",
  "Manoj",
  "Mohit",
  "Nikhil",
  "Nitin",
  "Pankaj",
  "Pradeep",
  "Rahul",
  "Rajesh",
  "Rakesh",
  "Ram",
  "Ravi",
  "Rohan",
  "Sachin",
  "Sandeep",
  "Sanjay",
  "Shyam",
  "Suresh",
  "Varun",
  "Vikram",
  "Vinay",
  "Vivek",
  "Yash",
  "Akash",
  "Ankit",
  "Anuj",
  "Aryan",
];

const FIRST_NAMES_FEMALE = [
  "Aarti",
  "Aditi",
  "Anjali",
  "Anita",
  "Archana",
  "Deepa",
  "Divya",
  "Geeta",
  "Kavita",
  "Komal",
  "Lata",
  "Meena",
  "Meera",
  "Neha",
  "Nisha",
  "Poonam",
  "Pooja",
  "Priya",
  "Radha",
  "Rekha",
  "Ritu",
  "Sarita",
  "Seema",
  "Shilpa",
  "Sonal",
  "Sunita",
  "Swati",
  "Usha",
  "Vandana",
  "Veena",
  "Aishwarya",
  "Ankita",
  "Bhavna",
  "Chandni",
  "Deepika",
  "Isha",
  "Jyoti",
  "Kiran",
  "Manisha",
  "Priyanka",
];

const LAST_NAMES = [
  "Sharma",
  "Verma",
  "Gupta",
  "Singh",
  "Kumar",
  "Patel",
  "Shah",
  "Joshi",
  "Mehta",
  "Agarwal",
  "Mishra",
  "Pandey",
  "Yadav",
  "Tiwari",
  "Dubey",
  "Choudhary",
  "Nair",
  "Iyer",
  "Pillai",
  "Reddy",
  "Rao",
  "Naidu",
  "Hegde",
  "Shetty",
  "Kaur",
  "Chauhan",
  "Bose",
  "Das",
  "Chatterjee",
  "Banerjee",
  "Mukherjee",
  "Sen",
  "Ghosh",
  "Roy",
  "Dutta",
  "Malik",
  "Saxena",
  "Shukla",
  "Srivastava",
  "Tripathi",
];

const STREETS = [
  "MG Road",
  "Gandhi Nagar",
  "Nehru Street",
  "Rajpath",
  "Civil Lines",
  "Station Road",
  "Market Road",
  "Park Street",
  "Church Road",
  "Main Bazaar",
  "Anna Salai",
  "Brigade Road",
  "Linking Road",
  "SV Road",
  "LB Shastri Marg",
  "Tilak Road",
  "Subhash Marg",
  "Sarojini Nagar",
  "Indira Nagar",
  "Lal Bagh Road",
];

const CITIES = [
  "Mumbai",
  "Delhi",
  "Bangalore",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Lucknow",
  "Kanpur",
  "Nagpur",
  "Surat",
  "Visakhapatnam",
  "Bhopal",
  "Patna",
  "Ludhiana",
  "Agra",
  "Nashik",
  "Faridabad",
];

const STATES = [
  "Maharashtra",
  "Delhi",
  "Karnataka",
  "Telangana",
  "Tamil Nadu",
  "West Bengal",
  "Gujarat",
  "Rajasthan",
  "Uttar Pradesh",
  "Madhya Pradesh",
  "Bihar",
  "Punjab",
  "Andhra Pradesh",
  "Haryana",
  "Kerala",
  "Odisha",
  "Jharkhand",
  "Assam",
  "Chhattisgarh",
  "Uttarakhand",
];

const ELECTIONS = [
  { name: "Lok Sabha General Elections", date: "2024-04-19", type: "National" },
  { name: "Lok Sabha General Elections", date: "2019-04-11", type: "National" },
  { name: "Lok Sabha General Elections", date: "2014-04-07", type: "National" },
  { name: "State Assembly Elections", date: "2023-11-07", type: "State" },
  { name: "State Assembly Elections", date: "2018-11-12", type: "State" },
  { name: "State Assembly Elections", date: "2013-11-05", type: "State" },
  {
    name: "Municipal Corporation Elections",
    date: "2022-02-27",
    type: "Local",
  },
  { name: "Panchayat Elections", date: "2021-04-08", type: "Local" },
  { name: "By-Elections", date: "2023-06-25", type: "By-Election" },
];

const CONSTITUENCIES = [
  "North Delhi",
  "South Mumbai",
  "Bangalore Central",
  "Hyderabad",
  "Chennai North",
  "Kolkata South",
  "Pune Cantonment",
  "Ahmedabad West",
  "Jaipur Rural",
  "Lucknow",
  "Varanasi",
  "Patna Sahib",
  "Surat East",
  "Nagpur",
  "Bhopal North",
];

function generateVoterId(rand: (max: number) => number): string {
  const states = ["DL", "MH", "KA", "TN", "UP", "GJ", "RJ", "WB", "AP", "MP"];
  const state = states[rand(states.length)];
  const digits = Array.from({ length: 7 }, () => rand(10)).join("");
  const letters =
    String.fromCharCode(65 + rand(26)) + String.fromCharCode(65 + rand(26));
  return `${state}${digits}${letters}`;
}

export function generateVoterFromAadhaar(aadhaar: string): {
  result: VoterLookupResult;
  votingHistory: VotingHistory[];
} {
  const seed = hashStr(aadhaar);
  const rand = makePrng(seed);

  // Gender: 0=Male, 1=Female, 2=Other (rare)
  const genderIdx = rand(10);
  const gender = genderIdx < 5 ? "Male" : genderIdx < 9 ? "Female" : "Other";

  // Name
  const firstName =
    gender === "Male"
      ? FIRST_NAMES_MALE[rand(FIRST_NAMES_MALE.length)]
      : gender === "Female"
        ? FIRST_NAMES_FEMALE[rand(FIRST_NAMES_FEMALE.length)]
        : FIRST_NAMES_MALE[rand(FIRST_NAMES_MALE.length)];
  const lastName = LAST_NAMES[rand(LAST_NAMES.length)];
  const fullName = `${firstName} ${lastName}`;

  // Age: ineligible Aadhaar (ending in 1, 5, or 9) get 10-18; all others get 19-65
  const lastChar = aadhaar.slice(-1);
  const isIneligibleAadhaar = ["1", "5", "9"].includes(lastChar);
  const age = isIneligibleAadhaar ? 10 + rand(9) : 19 + rand(47);

  // Address
  const houseNo = `${rand(999) + 1}/${String.fromCharCode(65 + rand(5))}`;
  const street = STREETS[rand(STREETS.length)];
  const city = CITIES[rand(CITIES.length)];
  const state = STATES[rand(STATES.length)];
  const pinCode = String(100000 + rand(900000));

  // Mobile: always start with 6/7/8/9
  const mobilePrefix = [6, 7, 8, 9][rand(4)];
  const mobileSuffix = Array.from({ length: 9 }, () => rand(10)).join("");
  const mobileNumber = `${mobilePrefix}${mobileSuffix}`;

  // Voter ID
  const _voterId = generateVoterId(rand);

  // Family group
  const familyGroupId = `FG${aadhaar.slice(0, 6)}`;

  // Eligible family members (0-3)
  const eligibleFamilyMembers = BigInt(rand(4));

  // Date of birth (approximate from age)
  const birthYear = 2026 - age;
  const birthMonth = String(rand(12) + 1).padStart(2, "0");
  const birthDay = String(rand(28) + 1).padStart(2, "0");
  const dateOfBirth = `${birthYear}-${birthMonth}-${birthDay}`;

  const voter = {
    id: BigInt(hashStr(`${aadhaar}id`) % 1000000),
    aadhaarNumber: aadhaar,
    fullName,
    dateOfBirth,
    age: BigInt(age),
    gender,
    houseNo,
    street,
    city,
    state,
    pinCode,
    mobileNumber,
    photoUrl: "",
    familyGroupId,
    isActive: true,
  };

  // Voting history: 2-5 elections
  const historyCount = 2 + rand(4);
  // Pick unique elections
  const availableElections = [...ELECTIONS];
  const pickedElections: typeof ELECTIONS = [];
  for (let i = 0; i < Math.min(historyCount, availableElections.length); i++) {
    const idx = rand(availableElections.length);
    pickedElections.push(availableElections[idx]);
    availableElections.splice(idx, 1);
  }
  // Sort by date descending
  pickedElections.sort((a, b) => b.date.localeCompare(a.date));

  const votingHistory: VotingHistory[] = pickedElections.map((e, i) => ({
    id: BigInt(i + 1),
    voterId: voter.id,
    electionName: e.name,
    electionDate: e.date,
    constituency: CONSTITUENCIES[rand(CONSTITUENCIES.length)],
  }));

  const result: VoterLookupResult = {
    voter,
    votingHistoryCount: BigInt(votingHistory.length),
    eligibleFamilyMembers,
  };

  return { result, votingHistory };
}
