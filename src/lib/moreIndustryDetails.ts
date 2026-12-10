/** Page content for the industries in moreIndustries.ts. Server only: read through lib/details.ts. */
import type { Detail } from "@/lib/details";

export const MORE_INDUSTRY_DETAILS: Record<string, Detail> = {
  "oil-gas": {
    "seo": {
      "title": "Oil & Gas Software & Website Development",
      "description": "Software and website development for oil and gas companies: websites, field reporting apps, asset and maintenance dashboards and workflow automation."
    },
    "headline": "Software and websites for oil and gas companies.",
    "related": [
      "websites-commerce",
      "ai-software-development",
      "ai-agents-automation"
    ],
    "problemSolutions": [
      {
        "problem": "Field reports arrive late, on paper or by chat",
        "solution": "A mobile app that works offline on site and syncs when the signal returns."
      },
      {
        "problem": "Nobody can see the state of every asset at once",
        "solution": "One dashboard for equipment, inspections and maintenance due dates."
      },
      {
        "problem": "Permits and approvals wait in inboxes",
        "solution": "Step-by-step digital approvals with a record of who signed what, and when."
      },
      {
        "problem": "Your website doesn't show what you can deliver",
        "solution": "A clear, fast corporate site covering operations, safety, certifications and tenders."
      },
      {
        "problem": "ERP, sensor and finance data never meet",
        "solution": "Integrations that bring them into one report, using the interfaces your systems already offer."
      }
    ],
    "useCases": [
      {
        "icon": "globe",
        "title": "Corporate and investor websites",
        "description": "Operations, safety, certifications, careers and tender pages your team can update."
      },
      {
        "icon": "smartphone",
        "title": "Field inspection apps",
        "description": "Checklists, photos and incident reports captured on site, online or offline."
      },
      {
        "icon": "layout-dashboard",
        "title": "Asset and maintenance dashboards",
        "description": "Equipment status, service history and upcoming work in one view."
      },
      {
        "icon": "workflow",
        "title": "Permit and approval workflows",
        "description": "Work permits and purchase approvals routed to the right people."
      },
      {
        "icon": "truck",
        "title": "Distribution and depot tracking",
        "description": "Orders, tankers and deliveries followed from depot to customer."
      },
      {
        "icon": "brain",
        "title": "Document search with AI",
        "description": "Ask a question across manuals and procedures and see the source page."
      }
    ],
    "process": [
      {
        "n": "1",
        "title": "Discovery",
        "description": "We map how work moves between sites, depots and head office, and agree what to build first."
      },
      {
        "n": "2",
        "title": "Design",
        "description": "Clickable screens you can try and change before any code is written."
      },
      {
        "n": "3",
        "title": "Build",
        "description": "Short cycles with a working demo you can check as it grows."
      },
      {
        "n": "4",
        "title": "Launch and care",
        "description": "We ship, watch how people use it and keep improving it with you."
      }
    ],
    "faqs": [
      {
        "q": "Can you build a website for my oil company?",
        "a": "Yes. We design and build corporate websites for oil and gas businesses, with pages for operations, safety, certifications, tenders and careers, and an editor your team can use."
      },
      {
        "q": "Can it work at sites with a weak connection?",
        "a": "Yes. We can build field apps that save work on the device and sync it when the connection returns."
      },
      {
        "q": "Can you connect to our ERP or sensor systems?",
        "a": "Usually, if the system offers an API or a data export. We check each one during discovery and tell you what is possible before you commit."
      },
      {
        "q": "How much will it cost and how long will it take?",
        "a": "It depends on the scope. After a short call we give you a written scope, a timeline and a price, before you commit to anything."
      },
      {
        "q": "Who owns the code?",
        "a": "You do. Source code, design files and documentation are handed over to you."
      }
    ]
  },
  "renewable-energy": {
    "seo": {
      "title": "Solar & Renewable Energy Software & Website Development",
      "description": "Software and website development for solar and renewable energy companies: websites with savings calculators, quote and survey flows, installation tracking and plant monitoring dashboards."
    },
    "headline": "Software and websites for solar and renewable energy companies.",
    "related": [
      "websites-commerce",
      "ai-software-development",
      "ui-ux-product-design"
    ],
    "problemSolutions": [
      {
        "problem": "Visitors can't tell what solar would save them",
        "solution": "A calculator on your site that gives an estimate and turns it into an enquiry."
      },
      {
        "problem": "Quotes take days to prepare",
        "solution": "A quote builder that pulls your panel, inverter and labour prices into a branded proposal."
      },
      {
        "problem": "Installations are tracked in spreadsheets",
        "solution": "A job board showing survey, approval, installation and handover for every site."
      },
      {
        "problem": "Customers keep calling to ask about progress",
        "solution": "A customer portal with status, documents and payment history."
      },
      {
        "problem": "Output data sits in several inverter apps",
        "solution": "One monitoring dashboard, fed by the data your inverter makers make available."
      }
    ],
    "useCases": [
      {
        "icon": "globe",
        "title": "Solar company websites",
        "description": "Fast, search-friendly sites with service areas, projects and a quote form."
      },
      {
        "icon": "bar-chart-2",
        "title": "Savings calculators",
        "description": "Estimates from roof size and bill, saved as a lead in your CRM."
      },
      {
        "icon": "file-text",
        "title": "Quote and proposal builder",
        "description": "Consistent proposals produced in minutes from your price list."
      },
      {
        "icon": "clipboard-list",
        "title": "Installation management",
        "description": "Crews, schedules, photos and sign-offs for each site."
      },
      {
        "icon": "activity",
        "title": "Plant monitoring dashboards",
        "description": "Generation, faults and maintenance across all installations."
      },
      {
        "icon": "users",
        "title": "Customer portals",
        "description": "Progress, invoices, warranties and support in one login."
      }
    ],
    "process": [
      {
        "n": "1",
        "title": "Discovery",
        "description": "We follow one customer from first enquiry to a working installation, and find where it slows down."
      },
      {
        "n": "2",
        "title": "Design",
        "description": "Clickable screens you can try and change before any code is written."
      },
      {
        "n": "3",
        "title": "Build",
        "description": "Short cycles with a working demo you can check as it grows."
      },
      {
        "n": "4",
        "title": "Launch and care",
        "description": "We ship, watch how people use it and keep improving it with you."
      }
    ],
    "faqs": [
      {
        "q": "Can you build a website for my solar company?",
        "a": "Yes. We build solar company websites with a savings calculator, service area pages, project galleries and a quote form that feeds your CRM."
      },
      {
        "q": "Can the website calculate a customer's savings?",
        "a": "Yes. We build the calculator from your own prices and assumptions, and label the result clearly as an estimate."
      },
      {
        "q": "Can you pull data from our inverters?",
        "a": "If the inverter maker offers an API, yes. We confirm that for your models before building."
      },
      {
        "q": "How much will it cost and how long will it take?",
        "a": "It depends on the scope. After a short call we give you a written scope, a timeline and a price, before you commit to anything."
      },
      {
        "q": "Who owns the code?",
        "a": "You do. Source code, design files and documentation are handed over to you."
      }
    ]
  },
  "power-utilities": {
    "seo": {
      "title": "Power & Utilities Software & Website Development",
      "description": "Software and website development for power and utility providers: customer portals, billing and metering systems, outage reporting and field crew apps."
    },
    "headline": "Software for power and utility providers.",
    "related": [
      "ai-software-development",
      "ai-agents-automation",
      "websites-commerce"
    ],
    "problemSolutions": [
      {
        "problem": "Customers queue or call just to check a bill",
        "solution": "A self-service portal and app for bills, payments and usage history."
      },
      {
        "problem": "Outage reports are hard to group and assign",
        "solution": "A map-based system that collects reports, groups them by area and assigns a crew."
      },
      {
        "problem": "Field crews work from phone calls",
        "solution": "A mobile job app with location, history and photo proof of completion."
      },
      {
        "problem": "Meter data is checked by hand",
        "solution": "Imports and checks that flag unusual readings before they become billing disputes."
      },
      {
        "problem": "Old systems make every change risky",
        "solution": "A step-by-step migration that keeps billing running while parts are replaced."
      }
    ],
    "useCases": [
      {
        "icon": "users",
        "title": "Customer self-service portals",
        "description": "Bills, payments, usage and requests without a phone call."
      },
      {
        "icon": "credit-card",
        "title": "Billing and payment systems",
        "description": "Tariffs, invoices, reminders and online payment."
      },
      {
        "icon": "map-pin",
        "title": "Outage management",
        "description": "Reports on a map, crews assigned, customers kept informed."
      },
      {
        "icon": "smartphone",
        "title": "Field crew apps",
        "description": "Jobs, checklists and photos on the phone."
      },
      {
        "icon": "bar-chart-2",
        "title": "Consumption analytics",
        "description": "Demand, losses and collections shown clearly."
      },
      {
        "icon": "message-square",
        "title": "AI support assistant",
        "description": "Answers common billing questions and hands over the rest to your team."
      }
    ],
    "process": [
      {
        "n": "1",
        "title": "Discovery",
        "description": "We look at how a bill, a complaint and an outage travel through your organisation today."
      },
      {
        "n": "2",
        "title": "Design",
        "description": "Clickable screens you can try and change before any code is written."
      },
      {
        "n": "3",
        "title": "Build",
        "description": "Short cycles with a working demo you can check as it grows."
      },
      {
        "n": "4",
        "title": "Launch and care",
        "description": "We ship, watch how people use it and keep improving it with you."
      }
    ],
    "faqs": [
      {
        "q": "Can you build a customer portal for a utility company?",
        "a": "Yes. We build portals and mobile apps where customers see bills, pay online, report outages and track requests."
      },
      {
        "q": "Can you replace our billing system without downtime?",
        "a": "We plan the move in stages, run old and new side by side and switch over only when the figures match."
      },
      {
        "q": "How do you protect customer data?",
        "a": "We design roles, access logs and encryption into the system from the start, and agree your regulatory needs during discovery."
      },
      {
        "q": "How much will it cost and how long will it take?",
        "a": "It depends on the scope. After a short call we give you a written scope, a timeline and a price, before you commit to anything."
      },
      {
        "q": "Who owns the code?",
        "a": "You do. Source code, design files and documentation are handed over to you."
      }
    ]
  },
  "manufacturing": {
    "seo": {
      "title": "Manufacturing & Automation Software & Website Development",
      "description": "Software and website development for manufacturers: production dashboards, ERP integrations, quality control apps, inventory systems and process automation."
    },
    "headline": "Software and automation for manufacturers.",
    "related": [
      "ai-software-development",
      "ai-agents-automation",
      "websites-commerce"
    ],
    "problemSolutions": [
      {
        "problem": "Production numbers arrive a day late",
        "solution": "A live dashboard fed by operators or machines, by line and by shift."
      },
      {
        "problem": "Quality issues are found after shipping",
        "solution": "Digital checks at each stage, with photos and an alert when something fails."
      },
      {
        "problem": "Stock on screen doesn't match stock on the shelf",
        "solution": "Barcode or QR based stock movements that update inventory as they happen."
      },
      {
        "problem": "Staff retype the same data into several systems",
        "solution": "Automation that passes orders, stock and invoices between your tools."
      },
      {
        "problem": "Machines stop without warning",
        "solution": "Maintenance schedules and downtime logs that show which machine needs attention next."
      }
    ],
    "useCases": [
      {
        "icon": "layout-dashboard",
        "title": "Production dashboards",
        "description": "Output, downtime and targets for every line."
      },
      {
        "icon": "network",
        "title": "ERP development and integration",
        "description": "Orders, purchasing, stock and accounts working together."
      },
      {
        "icon": "package-check",
        "title": "Quality control apps",
        "description": "Inspections, defects and corrective actions on a tablet."
      },
      {
        "icon": "package",
        "title": "Inventory and warehouse systems",
        "description": "Receiving, picking and dispatch with scanning."
      },
      {
        "icon": "workflow",
        "title": "Process automation",
        "description": "Repetitive paperwork handled by rules and AI agents."
      },
      {
        "icon": "globe",
        "title": "Manufacturer websites",
        "description": "Product catalogues and enquiry forms for buyers and exporters."
      }
    ],
    "process": [
      {
        "n": "1",
        "title": "Discovery",
        "description": "We walk through one order from purchase to dispatch and note every place it is typed twice."
      },
      {
        "n": "2",
        "title": "Design",
        "description": "Clickable screens you can try and change before any code is written."
      },
      {
        "n": "3",
        "title": "Build",
        "description": "Short cycles with a working demo you can check as it grows."
      },
      {
        "n": "4",
        "title": "Launch and care",
        "description": "We ship, watch how people use it and keep improving it with you."
      }
    ],
    "faqs": [
      {
        "q": "Can you build a website for my factory?",
        "a": "Yes. We build manufacturer websites with product catalogues, certifications and enquiry forms aimed at buyers and export partners."
      },
      {
        "q": "Can you automate our manual processes?",
        "a": "Often, yes. We start with the task that costs the most hours, automate it and measure the result before moving on."
      },
      {
        "q": "Can you connect machines to a dashboard?",
        "a": "If the machine or its controller can share data, we can show it live. We check this on site details during discovery."
      },
      {
        "q": "How much will it cost and how long will it take?",
        "a": "It depends on the scope. After a short call we give you a written scope, a timeline and a price, before you commit to anything."
      },
      {
        "q": "Who owns the code?",
        "a": "You do. Source code, design files and documentation are handed over to you."
      }
    ]
  },
  "robotics": {
    "seo": {
      "title": "Robotics Software & Website Development",
      "description": "Software and website development for robotics companies: control dashboards, fleet monitoring, customer portals, AI features and product websites."
    },
    "headline": "Software for robotics companies.",
    "related": [
      "ai-software-development",
      "ai-agents-automation",
      "ui-ux-product-design"
    ],
    "problemSolutions": [
      {
        "problem": "The robot works, but only your engineers can run it",
        "solution": "A clear operator interface with guided steps and safe defaults."
      },
      {
        "problem": "You can't see how deployed units are doing",
        "solution": "Fleet monitoring with status, battery, faults and history for every unit."
      },
      {
        "problem": "Updates are risky and manual",
        "solution": "Managed releases that roll out gradually and can be rolled back."
      },
      {
        "problem": "Buyers don't understand what the product does",
        "solution": "A product website with demos, use cases and a way to book a trial."
      },
      {
        "problem": "Logs pile up and nobody reads them",
        "solution": "AI-assisted summaries that point to the likely fault."
      }
    ],
    "useCases": [
      {
        "icon": "monitor",
        "title": "Operator control panels",
        "description": "Web and tablet interfaces for running and supervising robots."
      },
      {
        "icon": "activity",
        "title": "Fleet monitoring",
        "description": "Live status, alerts and history across customer sites."
      },
      {
        "icon": "plug",
        "title": "APIs and integrations",
        "description": "Connect robots to warehouse, factory and business systems."
      },
      {
        "icon": "brain",
        "title": "AI and computer vision features",
        "description": "Detection and decision support added to your software."
      },
      {
        "icon": "users",
        "title": "Customer portals",
        "description": "Orders, documentation, support and usage reports."
      },
      {
        "icon": "globe",
        "title": "Product launch websites",
        "description": "Clear pages that explain the product and collect demand."
      }
    ],
    "process": [
      {
        "n": "1",
        "title": "Discovery",
        "description": "We learn what your robot already does, who operates it and what they need to see."
      },
      {
        "n": "2",
        "title": "Design",
        "description": "Clickable screens you can try and change before any code is written."
      },
      {
        "n": "3",
        "title": "Build",
        "description": "Short cycles with a working demo you can check as it grows."
      },
      {
        "n": "4",
        "title": "Launch and care",
        "description": "We ship, watch how people use it and keep improving it with you."
      }
    ],
    "faqs": [
      {
        "q": "Can you build software for my robotics startup?",
        "a": "Yes. We build the software around the robot: operator panels, fleet monitoring, customer portals, APIs and your product website."
      },
      {
        "q": "Do you build the robot hardware?",
        "a": "No. We build software. We work with your hardware and firmware team through the interfaces they expose."
      },
      {
        "q": "Can you add AI to our existing system?",
        "a": "Usually. We start with one feature, test it on your real data and keep a person in control of important decisions."
      },
      {
        "q": "How much will it cost and how long will it take?",
        "a": "It depends on the scope. After a short call we give you a written scope, a timeline and a price, before you commit to anything."
      },
      {
        "q": "Who owns the code?",
        "a": "You do. Source code, design files and documentation are handed over to you."
      }
    ]
  },
  "aviation": {
    "seo": {
      "title": "Aviation & Airlines Software & Website Development",
      "description": "Software and website development for airlines and aviation businesses: airline and travel agency websites, booking flows, crew and maintenance tools and passenger apps."
    },
    "headline": "Software and websites for airlines and aviation businesses.",
    "related": [
      "websites-commerce",
      "ai-software-development",
      "ui-ux-product-design"
    ],
    "problemSolutions": [
      {
        "problem": "Booking on a phone is slow and confusing",
        "solution": "A mobile-first booking flow with clear prices and fewer steps."
      },
      {
        "problem": "Delays reach passengers too late",
        "solution": "Automatic email, SMS and app updates when a flight's status changes."
      },
      {
        "problem": "Crew and ground tasks are coordinated by phone",
        "solution": "A shared roster and task app that everyone sees at once."
      },
      {
        "problem": "Maintenance records are hard to search",
        "solution": "Digital logs with reminders and a searchable history for each aircraft."
      },
      {
        "problem": "Support teams answer the same questions all day",
        "solution": "An AI assistant for common questions, with hand-over to staff."
      }
    ],
    "useCases": [
      {
        "icon": "globe",
        "title": "Airline and charter websites",
        "description": "Routes, fleet, booking and enquiries in a fast, clear site."
      },
      {
        "icon": "credit-card",
        "title": "Booking and payment flows",
        "description": "Search, fares, extras and secure checkout."
      },
      {
        "icon": "smartphone",
        "title": "Passenger apps",
        "description": "Trips, check-in details and live notifications."
      },
      {
        "icon": "clipboard-list",
        "title": "Crew and ground operations tools",
        "description": "Rosters, checklists and hand-overs."
      },
      {
        "icon": "file-text",
        "title": "Maintenance record systems",
        "description": "Logs, due dates and documents ready for audit."
      },
      {
        "icon": "plug",
        "title": "Reservation system integrations",
        "description": "Connections to the booking and distribution systems you use."
      }
    ],
    "process": [
      {
        "n": "1",
        "title": "Discovery",
        "description": "We trace a passenger's journey and a ground team's shift to find the slow points."
      },
      {
        "n": "2",
        "title": "Design",
        "description": "Clickable screens you can try and change before any code is written."
      },
      {
        "n": "3",
        "title": "Build",
        "description": "Short cycles with a working demo you can check as it grows."
      },
      {
        "n": "4",
        "title": "Launch and care",
        "description": "We ship, watch how people use it and keep improving it with you."
      }
    ],
    "faqs": [
      {
        "q": "Can you build a booking website for my airline or charter company?",
        "a": "Yes. We build airline, charter and aviation service websites with search, booking requests or full checkout, and content your team can edit."
      },
      {
        "q": "Can you integrate our reservation system?",
        "a": "If your provider offers an API, yes. We confirm access and limits before quoting that part."
      },
      {
        "q": "Do you build safety-critical flight software?",
        "a": "No. We build business, passenger and ground operations software, not onboard or flight control systems."
      },
      {
        "q": "How much will it cost and how long will it take?",
        "a": "It depends on the scope. After a short call we give you a written scope, a timeline and a price, before you commit to anything."
      },
      {
        "q": "Who owns the code?",
        "a": "You do. Source code, design files and documentation are handed over to you."
      }
    ]
  },
  "maritime": {
    "seo": {
      "title": "Maritime & Shipping Software & Website Development",
      "description": "Software and website development for shipping and maritime companies: shipment tracking, port and fleet dashboards, document automation and customer portals."
    },
    "headline": "Software for shipping and maritime companies.",
    "related": [
      "websites-commerce",
      "ai-agents-automation",
      "ai-software-development"
    ],
    "problemSolutions": [
      {
        "problem": "Customers email to ask where their cargo is",
        "solution": "A tracking portal that shows status and expected arrival."
      },
      {
        "problem": "Bills of lading and customs papers are typed by hand",
        "solution": "Document capture that reads the details and fills your system, with a person checking."
      },
      {
        "problem": "Vessel and port schedules live in separate sheets",
        "solution": "One schedule view with alerts when something changes."
      },
      {
        "problem": "Quotes take too long",
        "solution": "A rate and quote tool built from your own tariffs."
      },
      {
        "problem": "Certificates expire unnoticed",
        "solution": "Reminders for vessel, crew and equipment documents before they lapse."
      }
    ],
    "useCases": [
      {
        "icon": "globe",
        "title": "Shipping company websites",
        "description": "Services, routes, quote requests and tracking."
      },
      {
        "icon": "map-pin",
        "title": "Shipment tracking portals",
        "description": "Status and documents for each customer."
      },
      {
        "icon": "file-text",
        "title": "Document automation",
        "description": "Shipping papers created, read and filed with less typing."
      },
      {
        "icon": "layout-dashboard",
        "title": "Fleet and port dashboards",
        "description": "Schedules, delays and utilisation in one view."
      },
      {
        "icon": "users",
        "title": "Crew management",
        "description": "Certificates, rotations and records."
      },
      {
        "icon": "plug",
        "title": "Carrier and customs integrations",
        "description": "Data exchanged with the partners and platforms you rely on."
      }
    ],
    "process": [
      {
        "n": "1",
        "title": "Discovery",
        "description": "We follow one shipment's paperwork from booking to delivery and list every hand-over."
      },
      {
        "n": "2",
        "title": "Design",
        "description": "Clickable screens you can try and change before any code is written."
      },
      {
        "n": "3",
        "title": "Build",
        "description": "Short cycles with a working demo you can check as it grows."
      },
      {
        "n": "4",
        "title": "Launch and care",
        "description": "We ship, watch how people use it and keep improving it with you."
      }
    ],
    "faqs": [
      {
        "q": "Can you build a website for my shipping company?",
        "a": "Yes. We build shipping and freight websites with service and route pages, quote requests and a customer tracking area."
      },
      {
        "q": "Can customers track shipments online?",
        "a": "Yes. We build tracking on the data from your system or your carriers' APIs."
      },
      {
        "q": "Can you reduce our paperwork?",
        "a": "Yes. We automate the reading and creation of routine documents and keep a person approving the result."
      },
      {
        "q": "How much will it cost and how long will it take?",
        "a": "It depends on the scope. After a short call we give you a written scope, a timeline and a price, before you commit to anything."
      },
      {
        "q": "Who owns the code?",
        "a": "You do. Source code, design files and documentation are handed over to you."
      }
    ]
  },
  "construction": {
    "seo": {
      "title": "Construction Software & Website Development",
      "description": "Software and website development for construction companies: contractor websites, project dashboards, site reporting apps, estimate tools and approval workflows."
    },
    "headline": "Software and websites for construction companies.",
    "related": [
      "websites-commerce",
      "ai-software-development",
      "ui-ux-product-design"
    ],
    "problemSolutions": [
      {
        "problem": "You learn about delays too late",
        "solution": "Daily site reports with photos that show progress against plan."
      },
      {
        "problem": "Estimates are rebuilt from scratch",
        "solution": "Estimate templates driven by your own rates and materials."
      },
      {
        "problem": "Drawings and revisions get mixed up",
        "solution": "One place for documents where the latest version is obvious."
      },
      {
        "problem": "Material requests are lost in chat",
        "solution": "A request and approval flow from site to purchasing."
      },
      {
        "problem": "Your past work isn't visible online",
        "solution": "A portfolio website that shows projects, capability and a way to enquire."
      }
    ],
    "useCases": [
      {
        "icon": "globe",
        "title": "Contractor and developer websites",
        "description": "Project portfolios, services and tender enquiries."
      },
      {
        "icon": "smartphone",
        "title": "Site reporting apps",
        "description": "Progress, attendance, photos and issues from the site."
      },
      {
        "icon": "layout-dashboard",
        "title": "Project dashboards",
        "description": "Budget, timeline and risks for each project."
      },
      {
        "icon": "file-text",
        "title": "Estimate and billing tools",
        "description": "Quotes, running bills and variations."
      },
      {
        "icon": "workflow",
        "title": "Procurement approvals",
        "description": "Requests, approvals and purchase orders."
      },
      {
        "icon": "users",
        "title": "Client portals",
        "description": "Progress photos, documents and payments for your clients."
      }
    ],
    "process": [
      {
        "n": "1",
        "title": "Discovery",
        "description": "We take one live project and map how updates, costs and approvals reach you."
      },
      {
        "n": "2",
        "title": "Design",
        "description": "Clickable screens you can try and change before any code is written."
      },
      {
        "n": "3",
        "title": "Build",
        "description": "Short cycles with a working demo you can check as it grows."
      },
      {
        "n": "4",
        "title": "Launch and care",
        "description": "We ship, watch how people use it and keep improving it with you."
      }
    ],
    "faqs": [
      {
        "q": "Can you build a website for my construction company?",
        "a": "Yes. We build construction company websites with project portfolios, services, certifications and enquiry forms, which your team can update."
      },
      {
        "q": "Can site engineers use it on their phones?",
        "a": "Yes. We design site tools for phones first, with large buttons and as little typing as possible."
      },
      {
        "q": "Can it replace our spreadsheets?",
        "a": "Yes, one process at a time. We import your existing data so nothing has to be entered again."
      },
      {
        "q": "How much will it cost and how long will it take?",
        "a": "It depends on the scope. After a short call we give you a written scope, a timeline and a price, before you commit to anything."
      },
      {
        "q": "Who owns the code?",
        "a": "You do. Source code, design files and documentation are handed over to you."
      }
    ]
  },
  "agriculture": {
    "seo": {
      "title": "Agriculture & Agritech Software & Website Development",
      "description": "Software and website development for agriculture businesses: farm management apps, supply chain tracking, B2B ordering and websites."
    },
    "headline": "Software and websites for agriculture businesses.",
    "related": [
      "websites-commerce",
      "ai-software-development",
      "ui-ux-product-design"
    ],
    "problemSolutions": [
      {
        "problem": "Farm records live in notebooks",
        "solution": "A simple mobile app for crops, livestock, inputs and costs."
      },
      {
        "problem": "You can't trace a batch back to its source",
        "solution": "Batch tracking from supplier through processing to buyer."
      },
      {
        "problem": "Dealers order by phone and mistakes follow",
        "solution": "An ordering portal with current prices, stock and order history."
      },
      {
        "problem": "Connectivity is poor in the field",
        "solution": "Apps that work offline and sync later."
      },
      {
        "problem": "Buyers can't verify your quality",
        "solution": "A website with products, certifications and traceability details."
      }
    ],
    "useCases": [
      {
        "icon": "globe",
        "title": "Agribusiness websites",
        "description": "Products, certifications and dealer or export enquiries."
      },
      {
        "icon": "smartphone",
        "title": "Farm management apps",
        "description": "Records, tasks and costs from the field."
      },
      {
        "icon": "shopping-cart",
        "title": "Dealer ordering portals",
        "description": "B2B orders, pricing and delivery status."
      },
      {
        "icon": "route",
        "title": "Traceability systems",
        "description": "Every batch followed from source to sale."
      },
      {
        "icon": "package",
        "title": "Inventory and cold storage",
        "description": "Stock levels, expiry and alerts."
      },
      {
        "icon": "bar-chart-2",
        "title": "Yield and sales reports",
        "description": "Clear numbers by farm, product and season."
      }
    ],
    "process": [
      {
        "n": "1",
        "title": "Discovery",
        "description": "We sit with the people in the field and the office and note what they record, and where."
      },
      {
        "n": "2",
        "title": "Design",
        "description": "Clickable screens you can try and change before any code is written."
      },
      {
        "n": "3",
        "title": "Build",
        "description": "Short cycles with a working demo you can check as it grows."
      },
      {
        "n": "4",
        "title": "Launch and care",
        "description": "We ship, watch how people use it and keep improving it with you."
      }
    ],
    "faqs": [
      {
        "q": "Can you build a website for my agriculture business?",
        "a": "Yes. We build websites for farms, feed producers and agritech companies, with product pages, certifications and dealer or export enquiry forms."
      },
      {
        "q": "Will an app work without internet?",
        "a": "Yes. We can build it to save records on the phone and sync them when you are back online."
      },
      {
        "q": "Can dealers order online?",
        "a": "Yes. We build ordering portals with each dealer's prices, stock and order history."
      },
      {
        "q": "How much will it cost and how long will it take?",
        "a": "It depends on the scope. After a short call we give you a written scope, a timeline and a price, before you commit to anything."
      },
      {
        "q": "Who owns the code?",
        "a": "You do. Source code, design files and documentation are handed over to you."
      }
    ]
  },
  "automotive": {
    "seo": {
      "title": "Automotive Software & Website Development",
      "description": "Software and website development for automotive businesses: dealership websites, vehicle inventory, service booking, workshop management and parts ordering."
    },
    "headline": "Software and websites for automotive businesses.",
    "related": [
      "websites-commerce",
      "ai-software-development",
      "ui-ux-product-design"
    ],
    "problemSolutions": [
      {
        "problem": "Online stock is out of date",
        "solution": "A vehicle inventory that updates once and shows everywhere on your site."
      },
      {
        "problem": "Service bookings happen only by phone",
        "solution": "Online booking with real time slots and reminders."
      },
      {
        "problem": "Workshop jobs are tracked on a whiteboard",
        "solution": "A job board with status, parts used and customer approval."
      },
      {
        "problem": "Finding the right part takes too long",
        "solution": "A parts catalogue searchable by model and number."
      },
      {
        "problem": "Leads go cold",
        "solution": "Enquiries sent straight to your CRM with follow-up reminders."
      }
    ],
    "useCases": [
      {
        "icon": "globe",
        "title": "Dealership websites",
        "description": "Searchable stock, finance enquiries and test drive requests."
      },
      {
        "icon": "clipboard-list",
        "title": "Service booking",
        "description": "Customers pick a slot and get reminders."
      },
      {
        "icon": "layout-dashboard",
        "title": "Workshop management",
        "description": "Jobs, technicians, parts and invoices."
      },
      {
        "icon": "shopping-cart",
        "title": "Parts eCommerce",
        "description": "Online parts sales with compatibility search."
      },
      {
        "icon": "users",
        "title": "CRM and follow-up",
        "description": "Every lead and service customer in one place."
      },
      {
        "icon": "plug",
        "title": "Marketplace and DMS integrations",
        "description": "Stock and customer data shared with the systems you use."
      }
    ],
    "process": [
      {
        "n": "1",
        "title": "Discovery",
        "description": "We follow a buyer and a service customer from first search to handover."
      },
      {
        "n": "2",
        "title": "Design",
        "description": "Clickable screens you can try and change before any code is written."
      },
      {
        "n": "3",
        "title": "Build",
        "description": "Short cycles with a working demo you can check as it grows."
      },
      {
        "n": "4",
        "title": "Launch and care",
        "description": "We ship, watch how people use it and keep improving it with you."
      }
    ],
    "faqs": [
      {
        "q": "Can you build a website for my car dealership?",
        "a": "Yes. We build dealership websites with searchable vehicle listings, test drive and finance enquiries, and an easy way to update stock."
      },
      {
        "q": "Can customers book a service online?",
        "a": "Yes. They choose a free slot and get a confirmation and reminder automatically."
      },
      {
        "q": "Do you build for parts sellers too?",
        "a": "Yes. We build parts stores with search by vehicle model and part number."
      },
      {
        "q": "How much will it cost and how long will it take?",
        "a": "It depends on the scope. After a short call we give you a written scope, a timeline and a price, before you commit to anything."
      },
      {
        "q": "Who owns the code?",
        "a": "You do. Source code, design files and documentation are handed over to you."
      }
    ]
  }
};
