// M5 – Sample data for the seed script (same demo data as the Phase 4 front end).
// "key" fields only link the records together here; MongoDB creates the real ids.
// "createdAt" keeps the original demo dates.
// All demo accounts use the password in SEED_PASSWORD below. The admin comes from .env (ADMIN_EMAIL / ADMIN_PASSWORD).

export const SEED_PASSWORD = 'Fayidh123';

export const categories = [
  {
    "key": "cat-1",
    "name": "Electronics",
    "description": "Computers, monitors, printers and other devices."
  },
  {
    "key": "cat-2",
    "name": "Furniture",
    "description": "Desks, chairs, shelves and cabinets."
  },
  {
    "key": "cat-3",
    "name": "Construction Materials",
    "description": "Wood, steel, tiles and building supplies."
  },
  {
    "key": "cat-4",
    "name": "Lab Equipment",
    "description": "Scientific and engineering lab tools."
  },
  {
    "key": "cat-5",
    "name": "Office Supplies",
    "description": "Paper, stationery and small office items."
  },
  {
    "key": "cat-6",
    "name": "Industrial Tools",
    "description": "Machines, hand tools and spare parts."
  }
];

export const users = [
  {
    "key": "u-org-1",
    "role": "organization",
    "orgType": "business",
    "name": "Al Noor Factory",
    "contactName": "Sara Ahmed",
    "email": "sara@alnoor.com",
    "phone": "0551234567",
    "city": "Dammam",
    "address": "2nd Industrial City",
    "description": "Steel and metal parts manufacturer.",
    "status": "active",
    "createdAt": "2026-09-02"
  },
  {
    "key": "u-org-2",
    "role": "organization",
    "orgType": "educational",
    "name": "Dammam Technical College",
    "contactName": "Khalid Alharbi",
    "email": "khalid@dtc.edu.sa",
    "phone": "0559871111",
    "city": "Dammam",
    "address": "King Saud Street",
    "description": "Technical college for engineering and IT diplomas.",
    "status": "active",
    "createdAt": "2026-09-05"
  },
  {
    "key": "u-org-3",
    "role": "organization",
    "orgType": "business",
    "name": "Green Build Co.",
    "contactName": "Mona Alqahtani",
    "email": "mona@greenbuild.com",
    "phone": "0543332222",
    "city": "Khobar",
    "address": "Prince Turki Street",
    "description": "Construction company focused on sustainable building.",
    "status": "active",
    "createdAt": "2026-09-10"
  },
  {
    "key": "u-org-4",
    "role": "organization",
    "orgType": "business",
    "name": "Fake Supplies Co.",
    "contactName": "Omar Saleh",
    "email": "omar@fakesupplies.com",
    "phone": "0500000000",
    "city": "Riyadh",
    "address": "Olaya",
    "description": "Account suspended for posting misleading listings.",
    "status": "suspended",
    "createdAt": "2026-09-12"
  },
  {
    "key": "u-stu-1",
    "role": "student",
    "name": "Reem Khalid",
    "university": "Imam Abdulrahman Bin Faisal University",
    "email": "442001234@iau.edu.sa",
    "phone": "0559876543",
    "city": "Dammam",
    "verified": true,
    "status": "active",
    "createdAt": "2026-09-15"
  },
  {
    "key": "u-stu-2",
    "role": "student",
    "name": "Lama Fahad",
    "university": "King Fahd University of Petroleum and Minerals",
    "email": "s202312345@kfupm.edu.sa",
    "phone": "0561112233",
    "city": "Dhahran",
    "verified": false,
    "status": "active",
    "createdAt": "2026-10-01"
  }
];

export const listings = [
  {
    "key": "l-1",
    "owner": "u-org-1",
    "category": "cat-1",
    "name": "Desktop Computers",
    "type": "donation",
    "price": null,
    "quantity": 5,
    "condition": "Used – good",
    "location": "Dammam",
    "description": "Dell OptiPlex desktops (i5, 8GB RAM). Working, replaced after an IT upgrade.",
    "images": [
      "/images/computers.jpg"
    ],
    "status": "available",
    "createdAt": "2026-10-02"
  },
  {
    "key": "l-2",
    "owner": "u-org-1",
    "category": "cat-2",
    "name": "Office Chairs",
    "type": "sale",
    "price": 75,
    "quantity": 12,
    "condition": "Used – good",
    "location": "Dammam",
    "description": "Ergonomic office chairs with adjustable height.",
    "images": [
      "/images/chairs.jpeg"
    ],
    "status": "available",
    "createdAt": "2026-10-04"
  },
  {
    "key": "l-3",
    "owner": "u-org-3",
    "category": "cat-3",
    "name": "Wood Panels",
    "type": "donation",
    "price": null,
    "quantity": 40,
    "condition": "New",
    "location": "Khobar",
    "description": "Leftover plywood panels (120 × 240 cm) from a finished project.",
    "images": [
      "/images/wood-panels.jpeg"
    ],
    "status": "available",
    "createdAt": "2026-10-06"
  },
  {
    "key": "l-4",
    "owner": "u-org-3",
    "category": "cat-2",
    "name": "Metal Shelves",
    "type": "sale",
    "price": 800,
    "quantity": 3,
    "condition": "Used – fair",
    "location": "Khobar",
    "description": "Heavy-duty storage shelves, 5 levels each.",
    "images": [
      "/images/metal-shelf.jpeg"
    ],
    "status": "available",
    "createdAt": "2026-10-08"
  },
  {
    "key": "l-5",
    "owner": "u-org-2",
    "category": "cat-4",
    "name": "Digital Oscilloscopes",
    "type": "sale",
    "price": 450,
    "quantity": 4,
    "condition": "Like new",
    "location": "Dammam",
    "description": "2-channel 100 MHz oscilloscopes from a closed lab.",
    "images": [
      "/images/digital-oscilloscopes.jpeg"
    ],
    "status": "available",
    "createdAt": "2026-10-10"
  },
  {
    "key": "l-6",
    "owner": "u-org-1",
    "category": "cat-3",
    "name": "Steel Sheets",
    "type": "sale",
    "price": 120,
    "quantity": 25,
    "condition": "New",
    "location": "Dammam",
    "description": "Galvanized steel sheets, 2 mm, surplus from production.",
    "images": [
      "/images/steel-sheets.jpeg"
    ],
    "status": "available",
    "createdAt": "2026-10-12"
  },
  {
    "key": "l-7",
    "owner": "u-org-4",
    "category": "cat-1",
    "name": "Laptops (Brand New!!)",
    "type": "sale",
    "price": 50,
    "quantity": 100,
    "condition": "New",
    "location": "Riyadh",
    "description": "Too-good-to-be-true listing removed by the admin.",
    "images": [
      "/images/laptops.jpeg"
    ],
    "status": "removed",
    "createdAt": "2026-09-20"
  },
  {
    "key": "l-8",
    "owner": "u-org-3",
    "category": "cat-1",
    "name": "Old Printers",
    "type": "donation",
    "price": null,
    "quantity": 0,
    "condition": "Used – fair",
    "location": "Khobar",
    "description": "All units have been given away.",
    "images": [
      "/images/old-printers.jpeg"
    ],
    "status": "unavailable",
    "createdAt": "2026-09-25"
  }
];

export const requests = [
  {
    "key": "r-1",
    "listing": "l-1",
    "requester": "u-stu-1",
    "type": "donation",
    "quantity": 1,
    "purpose": "I need a computer to practice programming for my graduation project.",
    "status": "pending",
    "reason": "",
    "createdAt": "2026-10-20"
  },
  {
    "key": "r-2",
    "listing": "l-2",
    "requester": "u-org-2",
    "type": "purchase",
    "quantity": 6,
    "purpose": "",
    "status": "accepted",
    "reason": "",
    "createdAt": "2026-10-18"
  },
  {
    "key": "r-3",
    "listing": "l-3",
    "requester": "u-org-2",
    "type": "donation",
    "quantity": 10,
    "purpose": "Wood for the carpentry workshop used by our diploma students.",
    "status": "pending",
    "reason": "",
    "createdAt": "2026-10-21"
  },
  {
    "key": "r-4",
    "listing": "l-4",
    "requester": "u-stu-1",
    "type": "purchase",
    "quantity": 1,
    "purpose": "",
    "status": "rejected",
    "reason": "This item is reserved for organizations in Khobar.",
    "createdAt": "2026-10-15"
  },
  {
    "key": "r-5",
    "listing": "l-6",
    "requester": "u-org-3",
    "type": "purchase",
    "quantity": 5,
    "purpose": "",
    "status": "pending",
    "reason": "",
    "createdAt": "2026-10-22"
  },
  {
    "key": "r-6",
    "listing": "l-5",
    "requester": "u-org-1",
    "type": "purchase",
    "quantity": 1,
    "purpose": "",
    "status": "cancelled",
    "reason": "",
    "createdAt": "2026-10-11"
  }
];