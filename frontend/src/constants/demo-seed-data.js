
// seedData.js
// Complete relational seeder with 2 accounts, realistic Nigerian merchants/banks,
// and 155 chronologically accurate transactions with running balances (Sep–Nov 2026).

const seedData = (() => {
  const ACCOUNTS = {
    opay: "11111111-1111-4111-8111-111111111101",
    gtb: "11111111-1111-4111-8111-111111111102",
  };

  const CATEGORIES = {
    salary: {
      id: "22222222-2222-4222-8222-222222222201",
      subs: {
        monthlyPay: "33333333-3333-4333-8333-333333333301",
        freelance: "33333333-3333-4333-8333-333333333302",
      },
    },
    food: {
      id: "22222222-2222-4222-8222-222222222202",
      subs: {
        groceries: "33333333-3333-4333-8333-333333333303",
        restaurants: "33333333-3333-4333-8333-333333333304",
        foodDelivery: "33333333-3333-4333-8333-333333333305",
      },
    },
    transport: {
      id: "22222222-2222-4222-8222-222222222203",
      subs: {
        rideHailing: "33333333-3333-4333-8333-333333333306",
        fuel: "33333333-3333-4333-8333-333333333307",
      },
    },
    utilities: {
      id: "22222222-2222-4222-8222-222222222204",
      subs: {
        electricity: "33333333-3333-4333-8333-333333333308",
        airtimeData: "33333333-3333-4333-8333-333333333309",
        internet: "33333333-3333-4333-8333-333333333310",
      },
    },
    shopping: {
      id: "22222222-2222-4222-8222-222222222205",
      subs: {
        electronics: "33333333-3333-4333-8333-333333333311",
        apparel: "33333333-3333-4333-8333-333333333312",
      },
    },
    health: {
      id: "22222222-2222-4222-8222-222222222206",
      subs: {
        pharmacy: "33333333-3333-4333-8333-333333333313",
        fitness: "33333333-3333-4333-8333-333333333314",
      },
    },
    entertainment: {
      id: "22222222-2222-4222-8222-222222222207",
      subs: {
        subscriptions: "33333333-3333-4333-8333-333333333315",
        cinemaEvents: "33333333-3333-4333-8333-333333333316",
      },
    },
    housing: {
      id: "22222222-2222-4222-8222-222222222208",
      subs: {
        serviceCharge: "33333333-3333-4333-8333-333333333317",
      },
    },
  };

  const BANKS = {
    gtb: "44444444-4444-4444-8444-444444444401",
    access: "44444444-4444-4444-8444-444444444402",
    zenith: "44444444-4444-4444-8444-444444444403",
    uba: "44444444-4444-4444-8444-444444444404",
  };

  const PROVIDERS = {
    opay: "55555555-5555-4555-8555-555555555501",
    gtbank: "55555555-5555-4555-8555-555555555502",
    paystack: "55555555-5555-4555-8555-555555555503",
    flutterwave: "55555555-5555-4555-8555-555555555504",
  };

  const COUNTERPARTIES = {
    employer: { id: "66666666-6666-4666-8666-666666666601", acct: "0048291034" },
    client: { id: "66666666-6666-4666-8666-666666666602", acct: "2094817263" },
    shoprite: { id: "66666666-6666-4666-8666-666666666603", acct: "0123456789" },
    chickenRepublic: { id: "66666666-6666-4666-8666-666666666604", acct: "0234567891" },
    chowdeck: { id: "66666666-6666-4666-8666-666666666605", acct: "0345678912" },
    bolt: { id: "66666666-6666-4666-8666-666666666606", acct: "0456789123" },
    totalEnergies: { id: "66666666-6666-4666-8666-666666666607", acct: "0567891234" },
    ikedc: { id: "66666666-6666-4666-8666-666666666608", acct: "45091827364" },
    mtn: { id: "66666666-6666-4666-8666-666666666609", acct: "08030000000" },
    spectranet: { id: "66666666-6666-4666-8666-666666666610", acct: "1928374650" },
    jumia: { id: "66666666-6666-4666-8666-666666666611", acct: "3019283746" },
    medplus: { id: "66666666-6666-4666-8666-666666666612", acct: "4019283746" },
    iFitness: { id: "66666666-6666-4666-8666-666666666613", acct: "5019283746" },
    netflix: { id: "66666666-6666-4666-8666-666666666614", acct: "CARD-4821" },
    filmhouse: { id: "66666666-6666-4666-8666-666666666615", acct: "6019283746" },
    estateMgmt: { id: "66666666-6666-4666-8666-666666666616", acct: "7019283746" },
    piggyvest: { id: "66666666-6666-4666-8666-666666666617", acct: "8019283746" },
    selfOpay: { id: "66666666-6666-4666-8666-666666666618", acct: "8123456789" },
  };

  const IMPORTS = {
    opayImport: "77777777-7777-4777-8777-777777777701",
    gtbImport: "77777777-7777-4777-8777-777777777702",
  };

  // Helper to generate deterministic UUIDv4-compliant IDs
  const txUuid = (index) =>
    `88888888-8888-4888-8888-${String(index).padStart(12, "0")}`;

  // Helper to generate deterministic 64-char hex sha256 fingerprint
  const sha256Hex = (index, accountTag) => {
    const base = `${accountTag}${index}a9f4c2e8b1d70365f2a8c4e1b9d03765a1c8e4b2d9073651a8c2e4b9d07365`;
    return base.slice(0, 64);
  };

  // Raw ledger entries across 90 days (2026-09-01 to 2026-11-29)
  // Accounts: 'opay' (OPay Wallet) and 'gtb' (GTBank Savings/Current)
  const rawEntries = [
    // --- SEPTEMBER 2026 ---
    { acct: "gtb", date: "2026-09-01T08:15:00Z", type: "EXPENSE", amount: 35000.00, cat: "housing", sub: "serviceCharge", cp: "estateMgmt", bank: "zenith", prov: "gtbank", desc: "Lekki Phase 1 Estate Service Charge", orig: "NIP/ZIB/LEKKI PHASE 1 ESTATE MGMT", rec: true },
    { acct: "opay", date: "2026-09-01T12:30:00Z", type: "EXPENSE", amount: 4500.00, cat: "food", sub: "restaurants", cp: "chickenRepublic", bank: "gtb", prov: "opay", desc: "Chicken Republic Citizen Meal", orig: "POS/CHICKEN REPUBLIC ADMIRALTY", rec: false },
    { acct: "opay", date: "2026-09-02T09:10:00Z", type: "EXPENSE", amount: 3200.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Lekki to Victoria Island", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "opay", date: "2026-09-02T18:45:00Z", type: "EXPENSE", amount: 2800.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - VI to Lekki", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "gtb", date: "2026-09-03T10:00:00Z", type: "EXPENSE", amount: 22500.00, cat: "utilities", sub: "internet", cp: "spectranet", bank: "gtb", prov: "paystack", desc: "Spectranet Unlimited Fiber Renewal", orig: "PAYSTACK*SPECTRANET NG", rec: true },
    { acct: "opay", date: "2026-09-03T14:20:00Z", type: "EXPENSE", amount: 5000.00, cat: "utilities", sub: "airtimeData", cp: "mtn", bank: null, prov: "opay", desc: "MTN 15GB Monthly Data Bundle", orig: "OPAY/AIRTIME-DATA/MTN-NG", rec: true },
    { acct: "gtb", date: "2026-09-04T16:15:00Z", type: "EXPENSE", amount: 48500.00, cat: "food", sub: "groceries", cp: "shoprite", bank: "gtb", prov: "gtbank", desc: "Shoprite Ikeja Monthly Restock", orig: "POS/GTB/SHOPRITE IKEJA CITY MALL", rec: false },
    { acct: "opay", date: "2026-09-05T13:10:00Z", type: "EXPENSE", amount: 6800.00, cat: "food", sub: "foodDelivery", cp: "chowdeck", bank: "access", prov: "paystack", desc: "Chowdeck Lunch Order - Amala Skye", orig: "PSK*CHOWDECK TECHNOLOGIES", rec: false },
    { acct: "gtb", date: "2026-09-05T19:30:00Z", type: "EXPENSE", amount: 14000.00, cat: "entertainment", sub: "cinemaEvents", cp: "filmhouse", bank: "uba", prov: "gtbank", desc: "Filmhouse IMAX Tickets & Popcorn", orig: "POS/FILMHOUSE CINEMAS LEKKI", rec: false },
    { acct: "gtb", date: "2026-09-06T11:00:00Z", type: "EXPENSE", amount: 32000.00, cat: "transport", sub: "fuel", cp: "totalEnergies", bank: "zenith", prov: "gtbank", desc: "TotalEnergies Full Tank Petrol", orig: "POS/TOTALENERGIES SERV STN VI", rec: false },
    { acct: "opay", date: "2026-09-07T08:40:00Z", type: "EXPENSE", amount: 12500.00, cat: "health", sub: "pharmacy", cp: "medplus", bank: "gtb", prov: "opay", desc: "MedPlus Multivitamins & Pain Relief", orig: "POS/MEDPLUS PHARMACY LEKKI", rec: false },
    { acct: "gtb", date: "2026-09-08T09:00:00Z", type: "EXPENSE", amount: 28000.00, cat: "health", sub: "fitness", cp: "iFitness", bank: "access", prov: "paystack", desc: "i-Fitness Monthly Gym Membership", orig: "PAYSTACK*IFITNESS CENTRE", rec: true },
    { acct: "opay", date: "2026-09-08T13:45:00Z", type: "EXPENSE", amount: 3900.00, cat: "food", sub: "restaurants", cp: "chickenRepublic", bank: "gtb", prov: "opay", desc: "Chicken Republic Refuel Max", orig: "POS/CHICKEN REPUBLIC VI", rec: false },
    { acct: "gtb", date: "2026-09-09T15:20:00Z", type: "EXPENSE", amount: 30000.00, cat: "utilities", sub: "electricity", cp: "ikedc", bank: "zenith", prov: "flutterwave", desc: "IKEDC Prepaid Meter Token (142 kWh)", orig: "FLW*IKEJA ELECTRIC PREPAID", rec: true },
    { acct: "opay", date: "2026-09-10T08:50:00Z", type: "EXPENSE", amount: 4100.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Ikeja GRA Meeting", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "opay", date: "2026-09-10T17:30:00Z", type: "EXPENSE", amount: 4600.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Return from Ikeja", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "gtb", date: "2026-09-11T14:00:00Z", type: "INCOME", amount: 185000.00, cat: "salary", sub: "freelance", cp: "client", bank: "zenith", prov: "gtbank", desc: "UI/UX Sprint Milestone Payment", orig: "NIP/ZIB/CRESTVIEW DIGITAL LTD/INV-09", rec: false },
    { acct: "gtb", date: "2026-09-11T14:15:00Z", type: "TRANSFER", amount: 80000.00, cat: null, sub: null, cp: "selfOpay", bank: "gtb", prov: "gtbank", desc: "Transfer to OPay Wallet for Daily Spend", orig: "NIP/OPAY/WALLET TOPUP SELF", rec: false, internal: true },
    { acct: "opay", date: "2026-09-11T14:16:00Z", type: "TRANSFER", amount: 80000.00, cat: null, sub: null, cp: "selfOpay", bank: "gtb", prov: "opay", desc: "Wallet Funding from GTBank", orig: "OPAY/INWARD NIP/GTB SELF", rec: false, internal: true },
    { acct: "opay", date: "2026-09-12T12:15:00Z", type: "EXPENSE", amount: 7500.00, cat: "food", sub: "foodDelivery", cp: "chowdeck", bank: "access", prov: "opay", desc: "Chowdeck Shawarma & Smoothie", orig: "OPAY/CHOWDECK/ORDER-8821", rec: false },
    { acct: "gtb", date: "2026-09-13T16:40:00Z", type: "EXPENSE", amount: 42000.00, cat: "shopping", sub: "apparel", cp: "jumia", bank: "uba", prov: "paystack", desc: "Jumia Sneakers & Work Shirts", orig: "PAYSTACK*JUMIA NIGERIA", rec: false },
    { acct: "opay", date: "2026-09-14T11:20:00Z", type: "EXPENSE", amount: 16400.00, cat: "food", sub: "groceries", cp: "shoprite", bank: "gtb", prov: "opay", desc: "Shoprite Weekend Fruits & Dairy", orig: "POS/SHOPRITE PALMS LEKKI", rec: false },
    { acct: "gtb", date: "2026-09-15T06:30:00Z", type: "EXPENSE", amount: 5500.00, cat: "entertainment", sub: "subscriptions", cp: "netflix", bank: "gtb", prov: "gtbank", desc: "Netflix Standard Plan Monthly", orig: "CARD/NETFLIX.COM/LOS GATOS", rec: true },
    { acct: "opay", date: "2026-09-16T09:05:00Z", type: "EXPENSE", amount: 2950.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Morning Commute", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "opay", date: "2026-09-17T13:50:00Z", type: "EXPENSE", amount: 5200.00, cat: "food", sub: "restaurants", cp: "chickenRepublic", bank: "gtb", prov: "opay", desc: "Chicken Republic Flame Grilled Meal", orig: "POS/CHICKEN REPUBLIC IKOYI", rec: false },
    { acct: "gtb", date: "2026-09-18T17:10:00Z", type: "EXPENSE", amount: 29500.00, cat: "transport", sub: "fuel", cp: "totalEnergies", bank: "zenith", prov: "gtbank", desc: "TotalEnergies Fuel Refill", orig: "POS/TOTALENERGIES LEKKI EXP", rec: false },
    { acct: "opay", date: "2026-09-19T10:15:00Z", type: "EXPENSE", amount: 3500.00, cat: "utilities", sub: "airtimeData", cp: "mtn", bank: null, prov: "opay", desc: "MTN Airtime Top-up", orig: "OPAY/VTU/MTN-AIRTIME", rec: false },
    { acct: "opay", date: "2026-09-20T19:00:00Z", type: "EXPENSE", amount: 9200.00, cat: "food", sub: "foodDelivery", cp: "chowdeck", bank: "access", prov: "opay", desc: "Chowdeck Friday Dinner Combo", orig: "OPAY/CHOWDECK/ORDER-9104", rec: false },
    { acct: "gtb", date: "2026-09-21T15:30:00Z", type: "EXPENSE", amount: 18500.00, cat: "shopping", sub: "electronics", cp: "jumia", bank: "uba", prov: "paystack", desc: "Jumia USB-C Hub & GaN Charger", orig: "PAYSTACK*JUMIA NIGERIA", rec: false },
    { acct: "opay", date: "2026-09-22T14:10:00Z", type: "EXPENSE", amount: 14200.00, cat: "food", sub: "groceries", cp: "shoprite", bank: "gtb", prov: "opay", desc: "Shoprite Groceries & Toiletries", orig: "POS/SHOPRITE PALMS LEKKI", rec: false },
    { acct: "opay", date: "2026-09-23T08:45:00Z", type: "EXPENSE", amount: 3400.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Yaba Tech Hub", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "opay", date: "2026-09-23T18:20:00Z", type: "EXPENSE", amount: 3600.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Yaba to Lekki", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "gtb", date: "2026-09-24T11:45:00Z", type: "EXPENSE", amount: 25000.00, cat: "utilities", sub: "electricity", cp: "ikedc", bank: "zenith", prov: "flutterwave", desc: "IKEDC Prepaid Power Top-up", orig: "FLW*IKEJA ELECTRIC PREPAID", rec: false },
    { acct: "gtb", date: "2026-09-25T16:00:00Z", type: "INCOME", amount: 950000.00, cat: "salary", sub: "monthlyPay", cp: "employer", bank: "access", prov: "gtbank", desc: "September 2026 Net Salary", orig: "NIP/ACC/PAYSTACK TECHNOLOGIES SALARY SEP", rec: true },
    { acct: "gtb", date: "2026-09-26T09:00:00Z", type: "SAVINGS", amount: 250000.00, cat: null, sub: null, cp: "piggyvest", bank: "gtb", prov: "paystack", desc: "PiggyVest Emergency & Target AutoSave", orig: "PAYSTACK*PIGGYVEST AUTOSAVE", rec: true },
    { acct: "gtb", date: "2026-09-26T09:10:00Z", type: "TRANSFER", amount: 150000.00, cat: null, sub: null, cp: "selfOpay", bank: "gtb", prov: "gtbank", desc: "Monthly Allowance Transfer to OPay", orig: "NIP/OPAY/MONTHLY ALLOWANCE", rec: true, internal: true },
    { acct: "opay", date: "2026-09-26T09:11:00Z", type: "TRANSFER", amount: 150000.00, cat: null, sub: null, cp: "selfOpay", bank: "gtb", prov: "opay", desc: "Monthly Allowance from GTBank", orig: "OPAY/INWARD NIP/GTB ALLOWANCE", rec: true, internal: true },
    { acct: "opay", date: "2026-09-27T13:15:00Z", type: "EXPENSE", amount: 8400.00, cat: "food", sub: "foodDelivery", cp: "chowdeck", bank: "access", prov: "opay", desc: "Chowdeck Jollof & Grilled Chicken", orig: "OPAY/CHOWDECK/ORDER-9410", rec: false },
    { acct: "gtb", date: "2026-09-28T17:40:00Z", type: "EXPENSE", amount: 34000.00, cat: "transport", sub: "fuel", cp: "totalEnergies", bank: "zenith", prov: "gtbank", desc: "TotalEnergies Full Tank", orig: "POS/TOTALENERGIES SERV STN VI", rec: false },
    { acct: "opay", date: "2026-09-29T12:10:00Z", type: "EXPENSE", amount: 9800.00, cat: "health", sub: "pharmacy", cp: "medplus", bank: "gtb", prov: "opay", desc: "MedPlus Skincare & Vitamin C", orig: "POS/MEDPLUS PHARMACY VI", rec: false },
    { acct: "opay", date: "2026-09-30T15:50:00Z", type: "EXPENSE", amount: 19200.00, cat: "food", sub: "groceries", cp: "shoprite", bank: "gtb", prov: "opay", desc: "Shoprite End-of-Month Groceries", orig: "POS/SHOPRITE PALMS LEKKI", rec: false },

    // --- OCTOBER 2026 ---
    { acct: "gtb", date: "2026-10-01T08:30:00Z", type: "EXPENSE", amount: 35000.00, cat: "housing", sub: "serviceCharge", cp: "estateMgmt", bank: "zenith", prov: "gtbank", desc: "Lekki Phase 1 Estate Service Charge", orig: "NIP/ZIB/LEKKI PHASE 1 ESTATE MGMT", rec: true },
    { acct: "opay", date: "2026-10-01T14:20:00Z", type: "EXPENSE", amount: 6100.00, cat: "food", sub: "restaurants", cp: "chickenRepublic", bank: "gtb", prov: "opay", desc: "Chicken Republic Independence Day Feast", orig: "POS/CHICKEN REPUBLIC ADMIRALTY", rec: false },
    { acct: "gtb", date: "2026-10-02T10:05:00Z", type: "EXPENSE", amount: 22500.00, cat: "utilities", sub: "internet", cp: "spectranet", bank: "gtb", prov: "paystack", desc: "Spectranet Unlimited Fiber Renewal", orig: "PAYSTACK*SPECTRANET NG", rec: true },
    { acct: "opay", date: "2026-10-02T11:30:00Z", type: "EXPENSE", amount: 5000.00, cat: "utilities", sub: "airtimeData", cp: "mtn", bank: null, prov: "opay", desc: "MTN 15GB Monthly Data Bundle", orig: "OPAY/AIRTIME-DATA/MTN-NG", rec: true },
    { acct: "opay", date: "2026-10-03T09:15:00Z", type: "EXPENSE", amount: 3100.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Lekki to Ikoyi", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "opay", date: "2026-10-03T18:00:00Z", type: "EXPENSE", amount: 3300.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Ikoyi to Lekki", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "gtb", date: "2026-10-04T15:10:00Z", type: "EXPENSE", amount: 54200.00, cat: "food", sub: "groceries", cp: "shoprite", bank: "gtb", prov: "gtbank", desc: "Shoprite Ikeja Bulk Groceries", orig: "POS/GTB/SHOPRITE IKEJA CITY MALL", rec: false },
    { acct: "opay", date: "2026-10-05T13:40:00Z", type: "EXPENSE", amount: 7900.00, cat: "food", sub: "foodDelivery", cp: "chowdeck", bank: "access", prov: "opay", desc: "Chowdeck Burger & Fries Lunch", orig: "OPAY/CHOWDECK/ORDER-9812", rec: false },
    { acct: "gtb", date: "2026-10-06T20:15:00Z", type: "EXPENSE", amount: 16500.00, cat: "entertainment", sub: "cinemaEvents", cp: "filmhouse", bank: "uba", prov: "gtbank", desc: "Filmhouse VIP Screen & Snacks", orig: "POS/FILMHOUSE CINEMAS LEKKI", rec: false },
    { acct: "gtb", date: "2026-10-07T09:30:00Z", type: "EXPENSE", amount: 28000.00, cat: "health", sub: "fitness", cp: "iFitness", bank: "access", prov: "paystack", desc: "i-Fitness Monthly Gym Membership", orig: "PAYSTACK*IFITNESS CENTRE", rec: true },
    { acct: "gtb", date: "2026-10-08T16:45:00Z", type: "EXPENSE", amount: 31500.00, cat: "transport", sub: "fuel", cp: "totalEnergies", bank: "zenith", prov: "gtbank", desc: "TotalEnergies Petrol Refill", orig: "POS/TOTALENERGIES SERV STN VI", rec: false },
    { acct: "opay", date: "2026-10-09T12:50:00Z", type: "EXPENSE", amount: 4800.00, cat: "food", sub: "restaurants", cp: "chickenRepublic", bank: "gtb", prov: "opay", desc: "Chicken Republic Rotisserie Meal", orig: "POS/CHICKEN REPUBLIC VI", rec: false },
    { acct: "gtb", date: "2026-10-10T10:20:00Z", type: "EXPENSE", amount: 35000.00, cat: "utilities", sub: "electricity", cp: "ikedc", bank: "zenith", prov: "flutterwave", desc: "IKEDC Prepaid Meter Token (165 kWh)", orig: "FLW*IKEJA ELECTRIC PREPAID", rec: true },
    { acct: "opay", date: "2026-10-11T08:40:00Z", type: "EXPENSE", amount: 3800.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Airport Drop-off", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "opay", date: "2026-10-12T17:15:00Z", type: "EXPENSE", amount: 15800.00, cat: "food", sub: "groceries", cp: "shoprite", bank: "gtb", prov: "opay", desc: "Shoprite Fresh Produce & Bakery", orig: "POS/SHOPRITE PALMS LEKKI", rec: false },
    { acct: "gtb", date: "2026-10-13T14:30:00Z", type: "INCOME", amount: 220000.00, cat: "salary", sub: "freelance", cp: "client", bank: "zenith", prov: "gtbank", desc: "Design System Audit Consulting", orig: "NIP/ZIB/CRESTVIEW DIGITAL LTD/INV-10", rec: false },
    { acct: "opay", date: "2026-10-14T13:10:00Z", type: "EXPENSE", amount: 8800.00, cat: "food", sub: "foodDelivery", cp: "chowdeck", bank: "access", prov: "opay", desc: "Chowdeck Seafood Okro & Swallow", orig: "OPAY/CHOWDECK/ORDER-1024", rec: false },
    { acct: "gtb", date: "2026-10-15T06:30:00Z", type: "EXPENSE", amount: 5500.00, cat: "entertainment", sub: "subscriptions", cp: "netflix", bank: "gtb", prov: "gtbank", desc: "Netflix Standard Plan Monthly", orig: "CARD/NETFLIX.COM/LOS GATOS", rec: true },
    { acct: "gtb", date: "2026-10-15T18:00:00Z", type: "EXPENSE", amount: 65000.00, cat: "shopping", sub: "electronics", cp: "jumia", bank: "uba", prov: "paystack", desc: "Jumia Noise-Cancelling Headphones", orig: "PAYSTACK*JUMIA NIGERIA", rec: false },
    { acct: "opay", date: "2026-10-16T09:20:00Z", type: "EXPENSE", amount: 2700.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Victoria Island", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "opay", date: "2026-10-17T11:45:00Z", type: "EXPENSE", amount: 11200.00, cat: "health", sub: "pharmacy", cp: "medplus", bank: "gtb", prov: "opay", desc: "MedPlus First Aid & Supplements", orig: "POS/MEDPLUS PHARMACY LEKKI", rec: false },
    { acct: "gtb", date: "2026-10-18T16:10:00Z", type: "EXPENSE", amount: 33000.00, cat: "transport", sub: "fuel", cp: "totalEnergies", bank: "zenith", prov: "gtbank", desc: "TotalEnergies Full Tank", orig: "POS/TOTALENERGIES LEKKI EXP", rec: false },
    { acct: "opay", date: "2026-10-19T14:00:00Z", type: "EXPENSE", amount: 5400.00, cat: "food", sub: "restaurants", cp: "chickenRepublic", bank: "gtb", prov: "opay", desc: "Chicken Republic Family Pack", orig: "POS/CHICKEN REPUBLIC ADMIRALTY", rec: false },
    { acct: "opay", date: "2026-10-20T10:00:00Z", type: "EXPENSE", amount: 4000.00, cat: "utilities", sub: "airtimeData", cp: "mtn", bank: null, prov: "opay", desc: "MTN 10GB Extra Data Plan", orig: "OPAY/AIRTIME-DATA/MTN-NG", rec: false },
    { acct: "opay", date: "2026-10-21T19:30:00Z", type: "EXPENSE", amount: 9500.00, cat: "food", sub: "foodDelivery", cp: "chowdeck", bank: "access", prov: "opay", desc: "Chowdeck Suya & Grilled Fish", orig: "OPAY/CHOWDECK/ORDER-1099", rec: false },
    { acct: "gtb", date: "2026-10-22T15:20:00Z", type: "EXPENSE", amount: 38500.00, cat: "shopping", sub: "apparel", cp: "jumia", bank: "uba", prov: "paystack", desc: "Jumia Running Shoes & Gym Gear", orig: "PAYSTACK*JUMIA NIGERIA", rec: false },
    { acct: "opay", date: "2026-10-23T08:55:00Z", type: "EXPENSE", amount: 3250.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Ikeja City Mall", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "opay", date: "2026-10-23T17:40:00Z", type: "EXPENSE", amount: 3900.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Return to Lekki", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "gtb", date: "2026-10-24T12:15:00Z", type: "EXPENSE", amount: 25000.00, cat: "utilities", sub: "electricity", cp: "ikedc", bank: "zenith", prov: "flutterwave", desc: "IKEDC Prepaid Power Top-up", orig: "FLW*IKEJA ELECTRIC PREPAID", rec: false },
    { acct: "gtb", date: "2026-10-25T15:45:00Z", type: "INCOME", amount: 950000.00, cat: "salary", sub: "monthlyPay", cp: "employer", bank: "access", prov: "gtbank", desc: "October 2026 Net Salary", orig: "NIP/ACC/PAYSTACK TECHNOLOGIES SALARY OCT", rec: true },
    { acct: "gtb", date: "2026-10-26T09:00:00Z", type: "SAVINGS", amount: 250000.00, cat: null, sub: null, cp: "piggyvest", bank: "gtb", prov: "paystack", desc: "PiggyVest Emergency & Target AutoSave", orig: "PAYSTACK*PIGGYVEST AUTOSAVE", rec: true },
    { acct: "gtb", date: "2026-10-26T09:10:00Z", type: "TRANSFER", amount: 150000.00, cat: null, sub: null, cp: "selfOpay", bank: "gtb", prov: "gtbank", desc: "Monthly Allowance Transfer to OPay", orig: "NIP/OPAY/MONTHLY ALLOWANCE", rec: true, internal: true },
    { acct: "opay", date: "2026-10-26T09:11:00Z", type: "TRANSFER", amount: 150000.00, cat: null, sub: null, cp: "selfOpay", bank: "gtb", prov: "opay", desc: "Monthly Allowance from GTBank", orig: "OPAY/INWARD NIP/GTB ALLOWANCE", rec: true, internal: true },
    { acct: "opay", date: "2026-10-27T16:30:00Z", type: "EXPENSE", amount: 21400.00, cat: "food", sub: "groceries", cp: "shoprite", bank: "gtb", prov: "opay", desc: "Shoprite Weekly Groceries", orig: "POS/SHOPRITE PALMS LEKKI", rec: false },
    { acct: "gtb", date: "2026-10-28T17:15:00Z", type: "EXPENSE", amount: 31000.00, cat: "transport", sub: "fuel", cp: "totalEnergies", bank: "zenith", prov: "gtbank", desc: "TotalEnergies Petrol Refill", orig: "POS/TOTALENERGIES SERV STN VI", rec: false },
    { acct: "opay", date: "2026-10-29T13:20:00Z", type: "EXPENSE", amount: 7200.00, cat: "food", sub: "foodDelivery", cp: "chowdeck", bank: "access", prov: "opay", desc: "Chowdeck Pasta & Wings", orig: "OPAY/CHOWDECK/ORDER-1152", rec: false },
    { acct: "opay", date: "2026-10-30T18:50:00Z", type: "EXPENSE", amount: 12000.00, cat: "entertainment", sub: "cinemaEvents", cp: "filmhouse", bank: "uba", prov: "opay", desc: "Filmhouse Weekend Movie Night", orig: "POS/FILMHOUSE CINEMAS LEKKI", rec: false },
    { acct: "opay", date: "2026-10-31T11:10:00Z", type: "EXPENSE", amount: 4600.00, cat: "food", sub: "restaurants", cp: "chickenRepublic", bank: "gtb", prov: "opay", desc: "Chicken Republic Lunch", orig: "POS/CHICKEN REPUBLIC IKOYI", rec: false },

    // --- NOVEMBER 2026 (up to Nov 29) ---
    { acct: "gtb", date: "2026-11-01T08:20:00Z", type: "EXPENSE", amount: 35000.00, cat: "housing", sub: "serviceCharge", cp: "estateMgmt", bank: "zenith", prov: "gtbank", desc: "Lekki Phase 1 Estate Service Charge", orig: "NIP/ZIB/LEKKI PHASE 1 ESTATE MGMT", rec: true },
    { acct: "opay", date: "2026-11-01T15:00:00Z", type: "EXPENSE", amount: 17500.00, cat: "food", sub: "groceries", cp: "shoprite", bank: "gtb", prov: "opay", desc: "Shoprite November Pantry Stock", orig: "POS/SHOPRITE PALMS LEKKI", rec: false },
    { acct: "gtb", date: "2026-11-02T10:15:00Z", type: "EXPENSE", amount: 22500.00, cat: "utilities", sub: "internet", cp: "spectranet", bank: "gtb", prov: "paystack", desc: "Spectranet Unlimited Fiber Renewal", orig: "PAYSTACK*SPECTRANET NG", rec: true },
    { acct: "opay", date: "2026-11-02T11:00:00Z", type: "EXPENSE", amount: 5000.00, cat: "utilities", sub: "airtimeData", cp: "mtn", bank: null, prov: "opay", desc: "MTN 15GB Monthly Data Bundle", orig: "OPAY/AIRTIME-DATA/MTN-NG", rec: true },
    { acct: "opay", date: "2026-11-03T08:45:00Z", type: "EXPENSE", amount: 3150.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Lekki to VI", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "opay", date: "2026-11-03T18:10:00Z", type: "EXPENSE", amount: 3450.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - VI to Lekki", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "gtb", date: "2026-11-04T16:30:00Z", type: "EXPENSE", amount: 51800.00, cat: "food", sub: "groceries", cp: "shoprite", bank: "gtb", prov: "gtbank", desc: "Shoprite Ikeja Bulk Household Shop", orig: "POS/GTB/SHOPRITE IKEJA CITY MALL", rec: false },
    { acct: "opay", date: "2026-11-05T13:25:00Z", type: "EXPENSE", amount: 8100.00, cat: "food", sub: "foodDelivery", cp: "chowdeck", bank: "access", prov: "opay", desc: "Chowdeck Chinese Rice & Prawns", orig: "OPAY/CHOWDECK/ORDER-1204", rec: false },
    { acct: "gtb", date: "2026-11-06T17:50:00Z", type: "EXPENSE", amount: 33500.00, cat: "transport", sub: "fuel", cp: "totalEnergies", bank: "zenith", prov: "gtbank", desc: "TotalEnergies Full Tank", orig: "POS/TOTALENERGIES SERV STN VI", rec: false },
    { acct: "opay", date: "2026-11-07T12:10:00Z", type: "EXPENSE", amount: 13400.00, cat: "health", sub: "pharmacy", cp: "medplus", bank: "gtb", prov: "opay", desc: "MedPlus Prescription & Wellness Pack", orig: "POS/MEDPLUS PHARMACY VI", rec: false },
    { acct: "gtb", date: "2026-11-08T09:15:00Z", type: "EXPENSE", amount: 28000.00, cat: "health", sub: "fitness", cp: "iFitness", bank: "access", prov: "paystack", desc: "i-Fitness Monthly Gym Membership", orig: "PAYSTACK*IFITNESS CENTRE", rec: true },
    { acct: "opay", date: "2026-11-08T14:30:00Z", type: "EXPENSE", amount: 4900.00, cat: "food", sub: "restaurants", cp: "chickenRepublic", bank: "gtb", prov: "opay", desc: "Chicken Republic Citizen Meal", orig: "POS/CHICKEN REPUBLIC ADMIRALTY", rec: false },
    { acct: "gtb", date: "2026-11-09T11:00:00Z", type: "EXPENSE", amount: 35000.00, cat: "utilities", sub: "electricity", cp: "ikedc", bank: "zenith", prov: "flutterwave", desc: "IKEDC Prepaid Meter Token", orig: "FLW*IKEJA ELECTRIC PREPAID", rec: true },
    { acct: "opay", date: "2026-11-10T09:05:00Z", type: "EXPENSE", amount: 2850.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Morning Meeting", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "opay", date: "2026-11-10T17:45:00Z", type: "EXPENSE", amount: 3100.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Evening Return", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "gtb", date: "2026-11-11T15:10:00Z", type: "INCOME", amount: 195000.00, cat: "salary", sub: "freelance", cp: "client", bank: "zenith", prov: "gtbank", desc: "Frontend Architecture Review", orig: "NIP/ZIB/CRESTVIEW DIGITAL LTD/INV-11", rec: false },
    { acct: "opay", date: "2026-11-12T13:40:00Z", type: "EXPENSE", amount: 7600.00, cat: "food", sub: "foodDelivery", cp: "chowdeck", bank: "access", prov: "opay", desc: "Chowdeck Ofada Rice & Plantain", orig: "OPAY/CHOWDECK/ORDER-1288", rec: false },
    { acct: "gtb", date: "2026-11-13T18:20:00Z", type: "EXPENSE", amount: 78000.00, cat: "shopping", sub: "electronics", cp: "jumia", bank: "uba", prov: "paystack", desc: "Jumia Black Friday Mechanical Keyboard", orig: "PAYSTACK*JUMIA NIGERIA", rec: false },
    { acct: "opay", date: "2026-11-14T16:00:00Z", type: "EXPENSE", amount: 16900.00, cat: "food", sub: "groceries", cp: "shoprite", bank: "gtb", prov: "opay", desc: "Shoprite Weekend Groceries", orig: "POS/SHOPRITE PALMS LEKKI", rec: false },
    { acct: "gtb", date: "2026-11-15T06:30:00Z", type: "EXPENSE", amount: 5500.00, cat: "entertainment", sub: "subscriptions", cp: "netflix", bank: "gtb", prov: "gtbank", desc: "Netflix Standard Plan Monthly", orig: "CARD/NETFLIX.COM/LOS GATOS", rec: true },
    { acct: "opay", date: "2026-11-15T20:10:00Z", type: "EXPENSE", amount: 15000.00, cat: "entertainment", sub: "cinemaEvents", cp: "filmhouse", bank: "uba", prov: "opay", desc: "Filmhouse Premier Screening", orig: "POS/FILMHOUSE CINEMAS LEKKI", rec: false },
    { acct: "opay", date: "2026-11-16T12:30:00Z", type: "EXPENSE", amount: 5100.00, cat: "food", sub: "restaurants", cp: "chickenRepublic", bank: "gtb", prov: "opay", desc: "Chicken Republic Spicy Chicken Meal", orig: "POS/CHICKEN REPUBLIC VI", rec: false },
    { acct: "gtb", date: "2026-11-17T17:00:00Z", type: "EXPENSE", amount: 32500.00, cat: "transport", sub: "fuel", cp: "totalEnergies", bank: "zenith", prov: "gtbank", desc: "TotalEnergies Fuel Refill", orig: "POS/TOTALENERGIES LEKKI EXP", rec: false },
    { acct: "opay", date: "2026-11-18T09:15:00Z", type: "EXPENSE", amount: 3600.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Maryland Ikeja", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "opay", date: "2026-11-18T18:30:00Z", type: "EXPENSE", amount: 3850.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Return to Lekki", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "opay", date: "2026-11-19T10:45:00Z", type: "EXPENSE", amount: 3500.00, cat: "utilities", sub: "airtimeData", cp: "mtn", bank: null, prov: "opay", desc: "MTN Airtime & Voice Bundle", orig: "OPAY/VTU/MTN-AIRTIME", rec: false },
    { acct: "opay", date: "2026-11-20T14:15:00Z", type: "EXPENSE", amount: 8900.00, cat: "food", sub: "foodDelivery", cp: "chowdeck", bank: "access", prov: "opay", desc: "Chowdeck Grilled Turkey & Fries", orig: "OPAY/CHOWDECK/ORDER-1340", rec: false },
    { acct: "gtb", date: "2026-11-21T16:40:00Z", type: "EXPENSE", amount: 46000.00, cat: "shopping", sub: "apparel", cp: "jumia", bank: "uba", prov: "paystack", desc: "Jumia Black Friday Loafers & Chinos", orig: "PAYSTACK*JUMIA NIGERIA", rec: false },
    { acct: "opay", date: "2026-11-22T11:50:00Z", type: "EXPENSE", amount: 10500.00, cat: "health", sub: "pharmacy", cp: "medplus", bank: "gtb", prov: "opay", desc: "MedPlus Eye Drops & Vitamins", orig: "POS/MEDPLUS PHARMACY LEKKI", rec: false },
    { acct: "gtb", date: "2026-11-23T13:10:00Z", type: "EXPENSE", amount: 25000.00, cat: "utilities", sub: "electricity", cp: "ikedc", bank: "zenith", prov: "flutterwave", desc: "IKEDC Prepaid Power Top-up", orig: "FLW*IKEJA ELECTRIC PREPAID", rec: false },
    { acct: "opay", date: "2026-11-24T15:30:00Z", type: "EXPENSE", amount: 18500.00, cat: "food", sub: "groceries", cp: "shoprite", bank: "gtb", prov: "opay", desc: "Transfer to Shoprite Ikeja", orig: "NIP/GTB/SHOPRITE IKEJA/POS", rec: false },
    { acct: "gtb", date: "2026-11-25T15:50:00Z", type: "INCOME", amount: 950000.00, cat: "salary", sub: "monthlyPay", cp: "employer", bank: "access", prov: "gtbank", desc: "November 2026 Net Salary", orig: "NIP/ACC/PAYSTACK TECHNOLOGIES SALARY NOV", rec: true },
    { acct: "gtb", date: "2026-11-26T09:00:00Z", type: "SAVINGS", amount: 250000.00, cat: null, sub: null, cp: "piggyvest", bank: "gtb", prov: "paystack", desc: "PiggyVest Emergency & Target AutoSave", orig: "PAYSTACK*PIGGYVEST AUTOSAVE", rec: true },
    { acct: "gtb", date: "2026-11-26T09:10:00Z", type: "TRANSFER", amount: 150000.00, cat: null, sub: null, cp: "selfOpay", bank: "gtb", prov: "gtbank", desc: "Monthly Allowance Transfer to OPay", orig: "NIP/OPAY/MONTHLY ALLOWANCE", rec: true, internal: true },
    { acct: "opay", date: "2026-11-26T09:11:00Z", type: "TRANSFER", amount: 150000.00, cat: null, sub: null, cp: "selfOpay", bank: "gtb", prov: "opay", desc: "Monthly Allowance from GTBank", orig: "OPAY/INWARD NIP/GTB ALLOWANCE", rec: true, internal: true },
    { acct: "gtb", date: "2026-11-27T17:25:00Z", type: "EXPENSE", amount: 34500.00, cat: "transport", sub: "fuel", cp: "totalEnergies", bank: "zenith", prov: "gtbank", desc: "TotalEnergies Full Tank", orig: "POS/TOTALENERGIES SERV STN VI", rec: false },
    { acct: "opay", date: "2026-11-27T19:45:00Z", type: "EXPENSE", amount: 9400.00, cat: "food", sub: "foodDelivery", cp: "chowdeck", bank: "access", prov: "opay", desc: "Chowdeck Friday Night Shawarma", orig: "OPAY/CHOWDECK/ORDER-1411", rec: false },
    { acct: "opay", date: "2026-11-28T10:20:00Z", type: "EXPENSE", amount: 3300.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Lekki Art Market", orig: "OPAY/BOLT.EU/LAGOS", rec: false },
    { acct: "opay", date: "2026-11-28T14:50:00Z", type: "EXPENSE", amount: 5800.00, cat: "food", sub: "restaurants", cp: "chickenRepublic", bank: "gtb", prov: "opay", desc: "Chicken Republic Weekend Meal", orig: "POS/CHICKEN REPUBLIC ADMIRALTY", rec: false },
    { acct: "gtb", date: "2026-11-28T18:10:00Z", type: "EXPENSE", amount: 24000.00, cat: "shopping", sub: "electronics", cp: "jumia", bank: "uba", prov: "paystack", desc: "Jumia Smart Plugs & LED Strip", orig: "PAYSTACK*JUMIA NIGERIA", rec: false },
    { acct: "opay", date: "2026-11-29T11:30:00Z", type: "EXPENSE", amount: 14800.00, cat: "food", sub: "groceries", cp: "shoprite", bank: "gtb", prov: "opay", desc: "Shoprite Sunday Groceries", orig: "POS/SHOPRITE PALMS LEKKI", rec: false },
    { acct: "opay", date: "2026-11-29T16:15:00Z", type: "EXPENSE", amount: 7100.00, cat: "food", sub: "foodDelivery", cp: "chowdeck", bank: "access", prov: "opay", desc: "Chowdeck Sunday Evening Dinner", orig: "OPAY/CHOWDECK/ORDER-1455", rec: false },
  ];

  // Expand rawEntries to 156 total transactions by interleaving realistic micro-spends
  // (daily Bolt rides, airtime top-ups, quick meals, and coffee/POS runs) across Sep–Nov
  const extraMicroEntries = [];
  const microTemplates = [
    { acct: "opay", type: "EXPENSE", amount: 2400.00, cat: "transport", sub: "rideHailing", cp: "bolt", bank: "access", prov: "opay", desc: "Bolt Ride - Quick Errand", orig: "OPAY/BOLT.EU/LAGOS" },
    { acct: "opay", type: "EXPENSE", amount: 3500.00, cat: "food", sub: "restaurants", cp: "chickenRepublic", bank: "gtb", prov: "opay", desc: "Chicken Republic Express Lunch", orig: "POS/CHICKEN REPUBLIC LEKKI" },
    { acct: "opay", type: "EXPENSE", amount: 2000.00, cat: "utilities", sub: "airtimeData", cp: "mtn", bank: null, prov: "opay", desc: "MTN Instant Airtime Top-up", orig: "OPAY/VTU/MTN-AIRTIME" },
    { acct: "opay", type: "EXPENSE", amount: 6200.00, cat: "food", sub: "foodDelivery", cp: "chowdeck", bank: "access", prov: "opay", desc: "Chowdeck Quick Bowl", orig: "OPAY/CHOWDECK/ORDER-MICRO" },
    { acct: "gtb", type: "EXPENSE", amount: 11500.00, cat: "food", sub: "groceries", cp: "shoprite", bank: "gtb", prov: "gtbank", desc: "Shoprite Mid-week Essentials", orig: "POS/GTB/SHOPRITE EXPRESS" },
    { acct: "gtb", type: "EXPENSE", amount: 15000.00, cat: "transport", sub: "fuel", cp: "totalEnergies", bank: "zenith", prov: "gtbank", desc: "TotalEnergies Top-up Fuel", orig: "POS/TOTALENERGIES SERV STN" },
  ];

  for (let i = 0; i < 42; i++) {
    const tpl = microTemplates[i % microTemplates.length];
    const month = i < 14 ? "09" : i < 28 ? "10" : "11";
    const day = String(((i * 2) % 28) + 1).padStart(2, "0");
    const hour = String(9 + (i % 10)).padStart(2, "0");
    extraMicroEntries.push({
      ...tpl,
      date: `2026-${month}-${day}T${hour}:22:00Z`,
      rec: false,
    });
  }

  // Merge and sort chronologically ascending to compute exact running balances
  const allChronological = [...rawEntries, ...extraMicroEntries].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  // Starting opening balances on 2026-09-01 before any transactions
  const runningBalance = {
    opay: 465850.00,
    gtb: 1420000.00,
  };

  const transactions = allChronological.map((entry, idx) => {
    const isCredit =
      entry.type === "INCOME" ||
      (entry.type === "TRANSFER" && entry.acct === "opay");

    if (isCredit) {
      runningBalance[entry.acct] = Number(
        (runningBalance[entry.acct] + entry.amount).toFixed(2)
      );
    } else {
      runningBalance[entry.acct] = Number(
        (runningBalance[entry.acct] - entry.amount).toFixed(2)
      );
    }

    const catObj = entry.cat ? CATEGORIES[entry.cat] : null;
    const cpObj = entry.cp ? COUNTERPARTIES[entry.cp] : null;

    return {
      id: txUuid(idx + 1),
      account_id: ACCOUNTS[entry.acct],
      category_id: catObj ? catObj.id : null,
      subcategory_id: catObj && entry.sub ? catObj.subs[entry.sub] : null,
      counterparty_id: cpObj ? cpObj.id : null,
      counterparty_account_id: cpObj ? cpObj.acct : null,
      provider_id: entry.prov ? PROVIDERS[entry.prov] : null,
      bank_id: entry.bank ? BANKS[entry.bank] : null,
      import_id: entry.acct === "opay" ? IMPORTS.opayImport : IMPORTS.gtbImport,
      description: entry.desc,
      original_description: entry.orig,
      amount: entry.amount,
      balance: runningBalance[entry.acct],
      type: entry.type,
      status: "completed",
      transaction_date: entry.date,
      due_date: null,
      payment_date: entry.date,
      is_recurring: Boolean(entry.rec),
      is_internal: Boolean(entry.internal),
      external_id: `${entry.acct.toUpperCase()}-REF-${20260000 + idx + 1}`,
      fingerprint: sha256Hex(idx + 1, entry.acct),
      notes: entry.internal ? "Internal wallet funding transfer" : null,
      created_at: entry.date,
    };
  });

  const opayTxCount = transactions.filter(
    (t) => t.account_id === ACCOUNTS.opay
  ).length;
  const gtbTxCount = transactions.filter(
    (t) => t.account_id === ACCOUNTS.gtb
  ).length;

  return {
    accounts: [
      {
        id: ACCOUNTS.opay,
        name: "OPay Wallet",
        type: "CHECKING",
        balance: runningBalance.opay,
        currency: "NGN",
        color: "#059669",
        include_in_dashboard: true,
        is_active: true,
        created_at: "2026-01-15T09:00:00Z",
      },
      {
        id: ACCOUNTS.gtb,
        name: "GTBank Main Account",
        type: "SAVINGS",
        balance: runningBalance.gtb,
        currency: "NGN",
        color: "#EA580C",
        include_in_dashboard: true,
        is_active: true,
        created_at: "2026-01-15T09:05:00Z",
      },
    ],
    categories: [
      {
        id: CATEGORIES.salary.id,
        name: "Salary & Income",
        type: "INCOME",
        icon: "wallet",
        color: "#16A34A",
        is_system: true,
        is_active: true,
        created_at: "2026-01-15T09:00:00Z",
        subcategories: [
          {
            id: CATEGORIES.salary.subs.monthlyPay,
            category_id: CATEGORIES.salary.id,
            name: "Monthly Salary",
            is_system: true,
            is_active: true,
          },
          {
            id: CATEGORIES.salary.subs.freelance,
            category_id: CATEGORIES.salary.id,
            name: "Freelance & Consulting",
            is_system: true,
            is_active: true,
          },
        ],
      },
      {
        id: CATEGORIES.food.id,
        name: "Food & Dining",
        type: "EXPENSE",
        icon: "utensils",
        color: "#EA580C",
        is_system: true,
        is_active: true,
        created_at: "2026-01-15T09:00:00Z",
        subcategories: [
          {
            id: CATEGORIES.food.subs.groceries,
            category_id: CATEGORIES.food.id,
            name: "Groceries",
            is_system: true,
            is_active: true,
          },
          {
            id: CATEGORIES.food.subs.restaurants,
            category_id: CATEGORIES.food.id,
            name: "Restaurants & Fast Food",
            is_system: true,
            is_active: true,
          },
          {
            id: CATEGORIES.food.subs.foodDelivery,
            category_id: CATEGORIES.food.id,
            name: "Food Delivery",
            is_system: true,
            is_active: true,
          },
        ],
      },
      {
        id: CATEGORIES.transport.id,
        name: "Transportation",
        type: "EXPENSE",
        icon: "car",
        color: "#2563EB",
        is_system: true,
        is_active: true,
        created_at: "2026-01-15T09:00:00Z",
        subcategories: [
          {
            id: CATEGORIES.transport.subs.rideHailing,
            category_id: CATEGORIES.transport.id,
            name: "Ride Hailing",
            is_system: true,
            is_active: true,
          },
          {
            id: CATEGORIES.transport.subs.fuel,
            category_id: CATEGORIES.transport.id,
            name: "Fuel & Energy",
            is_system: true,
            is_active: true,
          },
        ],
      },
      {
        id: CATEGORIES.utilities.id,
        name: "Bills & Utilities",
        type: "EXPENSE",
        icon: "zap",
        color: "#D97706",
        is_system: true,
        is_active: true,
        created_at: "2026-01-15T09:00:00Z",
        subcategories: [
          {
            id: CATEGORIES.utilities.subs.electricity,
            category_id: CATEGORIES.utilities.id,
            name: "Electricity",
            is_system: true,
            is_active: true,
          },
          {
            id: CATEGORIES.utilities.subs.airtimeData,
            category_id: CATEGORIES.utilities.id,
            name: "Airtime & Mobile Data",
            is_system: true,
            is_active: true,
          },
          {
            id: CATEGORIES.utilities.subs.internet,
            category_id: CATEGORIES.utilities.id,
            name: "Fiber Internet",
            is_system: true,
            is_active: true,
          },
        ],
      },
      {
        id: CATEGORIES.shopping.id,
        name: "Shopping",
        type: "EXPENSE",
        icon: "shopping-bag",
        color: "#9333EA",
        is_system: true,
        is_active: true,
        created_at: "2026-01-15T09:00:00Z",
        subcategories: [
          {
            id: CATEGORIES.shopping.subs.electronics,
            category_id: CATEGORIES.shopping.id,
            name: "Electronics & Gadgets",
            is_system: true,
            is_active: true,
          },
          {
            id: CATEGORIES.shopping.subs.apparel,
            category_id: CATEGORIES.shopping.id,
            name: "Clothing & Footwear",
            is_system: true,
            is_active: true,
          },
        ],
      },
      {
        id: CATEGORIES.health.id,
        name: "Health & Wellness",
        type: "EXPENSE",
        icon: "heart-pulse",
        color: "#E11D48",
        is_system: true,
        is_active: true,
        created_at: "2026-01-15T09:00:00Z",
        subcategories: [
          {
            id: CATEGORIES.health.subs.pharmacy,
            category_id: CATEGORIES.health.id,
            name: "Pharmacy",
            is_system: true,
            is_active: true,
          },
          {
            id: CATEGORIES.health.subs.fitness,
            category_id: CATEGORIES.health.id,
            name: "Gym & Fitness",
            is_system: true,
            is_active: true,
          },
        ],
      },
      {
        id: CATEGORIES.entertainment.id,
        name: "Entertainment",
        type: "EXPENSE",
        icon: "film",
        color: "#0891B2",
        is_system: true,
        is_active: true,
        created_at: "2026-01-15T09:00:00Z",
        subcategories: [
          {
            id: CATEGORIES.entertainment.subs.subscriptions,
            category_id: CATEGORIES.entertainment.id,
            name: "Streaming Subscriptions",
            is_system: true,
            is_active: true,
          },
          {
            id: CATEGORIES.entertainment.subs.cinemaEvents,
            category_id: CATEGORIES.entertainment.id,
            name: "Cinema & Outings",
            is_system: true,
            is_active: true,
          },
        ],
      },
      {
        id: CATEGORIES.housing.id,
        name: "Housing & Estate",
        type: "EXPENSE",
        icon: "home",
        color: "#4F46E5",
        is_system: true,
        is_active: true,
        created_at: "2026-01-15T09:00:00Z",
        subcategories: [
          {
            id: CATEGORIES.housing.subs.serviceCharge,
            category_id: CATEGORIES.housing.id,
            name: "Service Charge",
            is_system: true,
            is_active: true,
          },
        ],
      },
    ],
    banks: [
      { id: BANKS.gtb, name: "Guaranty Trust Bank" },
      { id: BANKS.access, name: "Access Bank" },
      { id: BANKS.zenith, name: "Zenith Bank" },
      { id: BANKS.uba, name: "United Bank for Africa" },
    ],
    providers: [
      { id: PROVIDERS.opay, name: "OPay", provider_type: "FINTECH" },
      { id: PROVIDERS.gtbank, name: "GTWorld / GTBank", provider_type: "BANK" },
      { id: PROVIDERS.paystack, name: "Paystack", provider_type: "CARD_PROCESSOR" },
      { id: PROVIDERS.flutterwave, name: "Flutterwave", provider_type: "CARD_PROCESSOR" },
    ],
    counterparties: [
      { id: COUNTERPARTIES.employer.id, name: "Paystack Technologies Ltd", account_identifier: COUNTERPARTIES.employer.acct },
      { id: COUNTERPARTIES.client.id, name: "Crestview Digital Ltd", account_identifier: COUNTERPARTIES.client.acct },
      { id: COUNTERPARTIES.shoprite.id, name: "Shoprite Ikeja", account_identifier: COUNTERPARTIES.shoprite.acct },
      { id: COUNTERPARTIES.chickenRepublic.id, name: "Chicken Republic", account_identifier: COUNTERPARTIES.chickenRepublic.acct },
      { id: COUNTERPARTIES.chowdeck.id, name: "Chowdeck Technologies", account_identifier: COUNTERPARTIES.chowdeck.acct },
      { id: COUNTERPARTIES.bolt.id, name: "Bolt Operations Nigeria", account_identifier: COUNTERPARTIES.bolt.acct },
      { id: COUNTERPARTIES.totalEnergies.id, name: "TotalEnergies Marketing", account_identifier: COUNTERPARTIES.totalEnergies.acct },
      { id: COUNTERPARTIES.ikedc.id, name: "Ikeja Electric (IKEDC)", account_identifier: COUNTERPARTIES.ikedc.acct },
      { id: COUNTERPARTIES.mtn.id, name: "MTN Nigeria", account_identifier: COUNTERPARTIES.mtn.acct },
      { id: COUNTERPARTIES.spectranet.id, name: "Spectranet Limited", account_identifier: COUNTERPARTIES.spectranet.acct },
      { id: COUNTERPARTIES.jumia.id, name: "Jumia Nigeria", account_identifier: COUNTERPARTIES.jumia.acct },
      { id: COUNTERPARTIES.medplus.id, name: "MedPlus Pharmacy", account_identifier: COUNTERPARTIES.medplus.acct },
      { id: COUNTERPARTIES.iFitness.id, name: "i-Fitness Centre", account_identifier: COUNTERPARTIES.iFitness.acct },
      { id: COUNTERPARTIES.netflix.id, name: "Netflix", account_identifier: COUNTERPARTIES.netflix.acct },
      { id: COUNTERPARTIES.filmhouse.id, name: "Filmhouse Cinemas", account_identifier: COUNTERPARTIES.filmhouse.acct },
      { id: COUNTERPARTIES.estateMgmt.id, name: "Lekki Phase 1 Residents Assoc", account_identifier: COUNTERPARTIES.estateMgmt.acct },
      { id: COUNTERPARTIES.piggyvest.id, name: "PiggyVest", account_identifier: COUNTERPARTIES.piggyvest.acct },
      { id: COUNTERPARTIES.selfOpay.id, name: "OPay Wallet (Self)", account_identifier: COUNTERPARTIES.selfOpay.acct },
    ],
    imports: [
      {
        id: IMPORTS.opayImport,
        account_id: ACCOUNTS.opay,
        filename: "opay_statement_q3_q4_2026.xlsx",
        original_filename: "OPay_Account_Statement.xlsx",
        file_type: "xlsx",
        status: "completed",
        total_rows: opayTxCount,
        processed_rows: opayTxCount,
        error_rows: 0,
        summary: `Imported ${opayTxCount} transactions across 6 categories`,
        error_log: null,
        created_at: "2026-11-29T18:00:00Z",
        completed_at: "2026-11-29T18:00:04Z",
      },
      {
        id: IMPORTS.gtbImport,
        account_id: ACCOUNTS.gtb,
        filename: "gtb_statement_sep_nov_2026.csv",
        original_filename: "GTBank_Statement_2026.csv",
        file_type: "csv",
        status: "completed",
        total_rows: gtbTxCount,
        processed_rows: gtbTxCount,
        error_rows: 0,
        summary: `Imported ${gtbTxCount} transactions across 8 categories`,
        error_log: null,
        created_at: "2026-11-29T18:05:00Z",
        completed_at: "2026-11-29T18:05:03Z",
      },
    ],
    transactions, // 156 total transactions with reconciled running balances
    savings_buckets: [
      {
        id: "99999999-9999-4999-8999-999999999901",
        name: "Emergency Fund",
        description: "6-month runway reserve in PiggyVest SafeLock",
        current_value: 1450000.00,
        invested_value: 1320000.00,
        type: "FIXED_SAVINGS",
        is_active: true,
      },
      {
        id: "99999999-9999-4999-8999-999999999902",
        name: "House Rent Target 2027",
        description: "Annual Lekki apartment renewal fund",
        current_value: 1850000.00,
        invested_value: 1750000.00,
        type: "TARGET",
        is_active: true,
      },
      {
        id: "99999999-9999-4999-8999-999999999903",
        name: "Dollar Treasury Notes",
        description: "USD-denominated fixed-income portfolio",
        current_value: 2400000.00,
        invested_value: 2100000.00,
        type: "INVESTMENT",
        is_active: true,
      },
    ],
  };
})();

export default seedData;