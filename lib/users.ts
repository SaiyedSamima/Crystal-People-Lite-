export type User = { id: string; name: string; role: "manager" | "employee" };

const names = [
  "Aarav Sharma", "Priya Nair", "Rohan Das", "Sneha Iyer", "Vikram Singh",
  "Ananya Bose", "Karan Mehta", "Meera Pillai", "Arjun Reddy", "Isha Gupta",
  "Nikhil Joshi", "Pooja Shah", "Rahul Verma", "Divya Menon", "Sahil Khan",
  "Neha Kapoor", "Amit Ghosh", "Ritu Agarwal", "Dev Patel", "Farah Ali",
];

export const employees: User[] = names.map((name, i) => ({
  id: `e${String(i + 1).padStart(2, "0")}`,
  name,
  role: "employee",
}));

export const users: User[] = [{ id: "m01", name: "Manager", role: "manager" }, ...employees];

export const DIMENSIONS = [
  ["output_quality", "Output Quality"],
  ["attendance", "Attendance"],
  ["teamwork", "Teamwork"],
] as const;

export type Review = {
  id: number;
  employee_id: string;
  month: string;
  output_quality: number;
  attendance: number;
  teamwork: number;
  comment: string;
  goals: string[];
  created_at: string;
};

export const currentMonth = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit" })
    .format(new Date())
    .slice(0, 7);
