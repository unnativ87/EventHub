export const uid = () => crypto.randomUUID();
export const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
export const initial = () => ({
  name: "",
  description: "",
  category: "",
  date: today(),
  startTime: "09:00",
  endTime: "17:00",
  venue: "",
  mode: "Offline",
  organizer: "",
  contact: "",
  banner: "",
  logo: "",
  heading: "",
  highlights: "",
  color: "#5146c9",
  font: "Arial",
  capacity: 100,
  registrationStart: today(),
  registrationEnd: today(),
  sections: [
    "About the Event",
    "Event Schedule",
    "Speakers / Guests",
    "Sponsors",
    "Venue Details",
    "FAQs",
    "Contact Information",
  ].map((title) => ({ id: uid(), title, body: "" })),
  fields: [
    { id: "name", label: "Full name", type: "text", required: true },
    { id: "email", label: "Email", type: "email", required: true },
    { id: "phone", label: "Phone", type: "tel", required: true },
  ],
  tickets: [{ id: uid(), name: "General", capacity: 100 }],
});
