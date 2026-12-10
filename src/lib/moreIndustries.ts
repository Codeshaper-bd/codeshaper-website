/**
 * Industries added in code (owner, 10 Dec 2026) so people searching for their
 * own trade find a page about it. They describe what we can build; they claim
 * no past clients or results. An industry with the same address in the CMS
 * takes over.
 */
import type { IndustryLink } from "@/lib/navigation";

export const MORE_INDUSTRIES: IndustryLink[] = [
  {
    "label": "Oil & Gas",
    "href": "/industries/oil-gas",
    "icon": "fuel",
    "desc": "Field data you can act on",
    "summary": "Websites, field reporting apps, asset and maintenance dashboards and workflow automation for oil and gas companies.",
    "outcome": "Fewer delays between field and office",
    "systems": [
      "Field reports",
      "Asset tracking",
      "Compliance"
    ]
  },
  {
    "label": "Solar & Renewable Energy",
    "href": "/industries/renewable-energy",
    "icon": "sun",
    "desc": "More quotes, fewer spreadsheets",
    "summary": "Websites with savings calculators, quote and survey flows, installation tracking and plant monitoring dashboards for solar and renewable companies.",
    "outcome": "From enquiry to installed, in one place",
    "systems": [
      "Quotes",
      "Installations",
      "Monitoring"
    ]
  },
  {
    "label": "Power & Utilities",
    "href": "/industries/power-utilities",
    "icon": "zap",
    "desc": "Billing and outages under control",
    "summary": "Customer portals, billing and metering systems, outage reporting and field crew apps for power and utility providers.",
    "outcome": "Fewer calls, faster fixes",
    "systems": [
      "Billing",
      "Outages",
      "Field crews"
    ]
  },
  {
    "label": "Manufacturing & Automation",
    "href": "/industries/manufacturing",
    "icon": "factory",
    "desc": "See the floor in real time",
    "summary": "Production dashboards, ERP integrations, quality control apps, inventory systems and process automation for manufacturers.",
    "outcome": "Decisions from live data, not yesterday's sheet",
    "systems": [
      "Production",
      "Quality",
      "Inventory"
    ]
  },
  {
    "label": "Robotics",
    "href": "/industries/robotics",
    "icon": "bot",
    "desc": "Software that runs your robots",
    "summary": "Control dashboards, fleet monitoring, customer portals, AI features and product websites for robotics companies.",
    "outcome": "From prototype demo to product people can run",
    "systems": [
      "Fleet monitoring",
      "Control panels",
      "AI"
    ]
  },
  {
    "label": "Aviation & Airlines",
    "href": "/industries/aviation",
    "icon": "plane",
    "desc": "Smoother journeys, fewer desks",
    "summary": "Airline and travel agency websites, booking flows, crew and maintenance tools and passenger apps for aviation businesses.",
    "outcome": "Less waiting for passengers and staff",
    "systems": [
      "Booking",
      "Crew tools",
      "Maintenance"
    ]
  },
  {
    "label": "Maritime & Shipping",
    "href": "/industries/maritime",
    "icon": "ship",
    "desc": "Every shipment in sight",
    "summary": "Shipment tracking, port and fleet dashboards, document automation and customer portals for shipping and freight companies.",
    "outcome": "Fewer emails asking where the cargo is",
    "systems": [
      "Tracking",
      "Documents",
      "Fleet"
    ]
  },
  {
    "label": "Construction",
    "href": "/industries/construction",
    "icon": "hard-hat",
    "desc": "Projects on time and on record",
    "summary": "Contractor websites, project dashboards, site reporting apps, estimate tools and approval workflows for construction companies.",
    "outcome": "One picture of every site",
    "systems": [
      "Site reports",
      "Estimates",
      "Approvals"
    ]
  },
  {
    "label": "Agriculture & Agritech",
    "href": "/industries/agriculture",
    "icon": "sprout",
    "desc": "From field to buyer, traceable",
    "summary": "Farm management apps, supply chain tracking, B2B ordering and websites for agriculture, feed and agritech businesses.",
    "outcome": "Clear records from farm to sale",
    "systems": [
      "Farm records",
      "Supply chain",
      "Orders"
    ]
  },
  {
    "label": "Automotive",
    "href": "/industries/automotive",
    "icon": "car",
    "desc": "More bookings, less phone tag",
    "summary": "Dealership websites, vehicle inventory, service booking, workshop management and parts ordering for automotive businesses.",
    "outcome": "A fuller workshop and showroom",
    "systems": [
      "Inventory",
      "Service booking",
      "Parts"
    ]
  }
];
