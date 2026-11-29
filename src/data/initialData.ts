import { BoardMember, TransportSector } from '../types';

export const initialBoardMembers: BoardMember[] = [
  {
    id: "1",
    name: "Eng. Worku Alemu",
    title: "Board President",
    company: "National Freight & Logistics S.C.",
    sector: "Dry Cargo Transport",
    phone: "+251 911 234 567",
    email: "w.alemu@etef.org",
    bio: "Over 25 years of leadership in cross-border freight logistics and tripartite labor policy representation."
  },
  {
    id: "2",
    name: "Ato Bekele Tadesse",
    title: "Vice President",
    company: "National Dry Cargo Freight Assoc.",
    sector: "Cross-Border Cargo",
    phone: "+251 911 345 678",
    email: "b.tadesse@etef.org",
    bio: "Advocate for employer welfare, commercial fleet optimization, and occupational safety standard integration."
  },
  {
    id: "3",
    name: "Woizero Rahel Solomon",
    title: "Board Treasurer",
    company: "Abyssinia Fuel & Liquid Transporters",
    sector: "Liquid & Fuel Transport",
    phone: "+251 911 456 789",
    email: "r.solomon@etef.org",
    bio: "Expert in bulk liquid logistics compliance, sector risk management, and federation financial strategy."
  },
  {
    id: "4",
    name: "Ato Kassahun Haile",
    title: "Executive Board Member",
    company: "Inter-City Passenger Express S.C.",
    sector: "Cross-Country Passenger",
    phone: "+251 911 567 890",
    email: "k.haile@etef.org",
    bio: "Specialist in public transit standards, passenger safety regulations, and public-private dialogue."
  },
  {
    id: "5",
    name: "Ato Tewodros Girma",
    title: "Executive Board Member",
    company: "Addis Metro Taxi Employers Association",
    sector: "Urban Taxi & Transit",
    phone: "+251 911 678 901",
    email: "t.girma@etef.org",
    bio: "Driving modernization, digital dispatch compliance, and labor standards across urban transport operators."
  },
  {
    id: "6",
    name: "Ato Solomon Mesfin",
    title: "Executive Board Member",
    company: "Heavy Machinery & Towing Services",
    sector: "Lifting & Towing",
    phone: "+251 911 789 012",
    email: "s.mesfin@etef.org",
    bio: "Leading advocate for heavy equipment operation safety, driver training certification, and employer rights."
  }
];

export const transportSectors: TransportSector[] = [
  { name: "Dry Cargo Transport", amharic: "ደረቅ ጭነት" },
  { name: "Cross Country Passenger", amharic: "አገር አቋራጭ የሕዝብ" },
  { name: "Liquid & Fuel Transport", amharic: "ፈሳሽ ጭነት" },
  { name: "Taxi & City Transit", amharic: "ታክሲና የከተማ ትራንስፖርት" },
  { name: "Lifting & Towing Equipment", amharic: "ማንሻና መጎተቻ" },
  { name: "Specialized Logistics", amharic: "ሌሎች ልዩ ትራንስፖርቶች" }
];