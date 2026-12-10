/**
 * Industry pages, "Where AI helps" (owner, 10 Dec 2026, after jouleslabs.com/industries).
 * Four things AI can do in each industry, easiest to start with first. These are
 * what we would build, not finished client projects: never word them as results.
 */
export const INDUSTRY_AI: Record<string, [title: string, what: string][]> = {
  "ai": [
    ["Assistant on your own data", "Answers staff and customer questions from your documents, and shows where each answer came from."],
    ["Document reading", "Pulls names, dates and amounts out of files so nobody retypes them."],
    ["Agents for routine steps", "Drafts, files and follows up, then waits for a person to approve."],
    ["Quality checks", "Tests answers against real examples before and after every change."],
  ],
  "healthcare": [
    ["Appointment assistant", "Books, reschedules and reminds patients, and hands anything medical to staff."],
    ["Intake form reading", "Turns scanned forms and referrals into patient records for staff to confirm."],
    ["Visit note drafts", "Prepares a first draft of notes that the clinician edits and signs."],
    ["No-show prediction", "Flags likely missed visits so the front desk can call ahead."],
  ],
  "crypto": [
    ["Support assistant", "Answers account and wallet questions and passes risky cases to a person."],
    ["Unusual activity alerts", "Spots patterns worth a second look and explains why it flagged them."],
    ["Identity document checks", "Reads KYC documents and queues the unclear ones for review."],
    ["Research summaries", "Condenses project documents and updates into short, sourced notes."],
  ],
  "saas": [
    ["In-app help assistant", "Answers how-to questions from your docs, inside the product."],
    ["Churn warnings", "Shows which accounts are going quiet before they cancel."],
    ["Ticket triage", "Sorts and drafts replies so support starts halfway done."],
    ["Plain-language reports", "Lets users ask a question and get a chart, without building filters."],
  ],
  "ecommerce": [
    ["Product recommendations", "Suggests items based on what a shopper is looking at and has bought."],
    ["Shopping assistant", "Answers size, stock and delivery questions at any hour."],
    ["Product descriptions", "Drafts listings from your specs for your team to approve."],
    ["Stock forecasting", "Estimates what to reorder and when, from your sales history."],
  ],
  "fintech": [
    ["Fraud scoring", "Ranks transactions by risk so analysts check the right ones first."],
    ["Document checks", "Reads statements and IDs during onboarding and flags mismatches."],
    ["Support assistant", "Handles balance and card questions and escalates disputes."],
    ["Review summaries", "Gathers a case into one page; a person makes the decision."],
  ],
  "real-estate": [
    ["Lease reading", "Pulls rent, renewal dates and notice periods out of long contracts."],
    ["Lead assistant", "Replies to enquiries at once, qualifies them and books viewings."],
    ["Property matching", "Suggests listings that fit what a buyer actually asked for."],
    ["Maintenance triage", "Sorts tenant requests by urgency and sends them to the right person."],
  ],
  "logistics": [
    ["Shipping document reading", "Reads invoices, bills of lading and customs papers into your system."],
    ["Delay prediction", "Warns about late shipments while there is still time to act."],
    ["Route planning", "Suggests better delivery order from distance, load and time windows."],
    ["Tracking assistant", "Answers “where is my order?” without a phone call."],
  ],
  "travel": [
    ["Trip enquiry assistant", "Answers questions and collects dates and budget before your agent joins."],
    ["Quote drafts", "Builds a first itinerary and price from your own packages."],
    ["Booking document reading", "Reads passports and confirmations so staff stop retyping."],
    ["Review replies", "Drafts a reply to each review for your team to check."],
  ],
  "edtech": [
    ["Study assistant", "Explains lessons from your course material, not from the open internet."],
    ["Quiz drafts", "Turns a lesson into practice questions a teacher can edit."],
    ["Drop-off warnings", "Shows which learners have stopped, so someone can reach out."],
    ["Assignment feedback", "Gives a first round of comments; the teacher sets the grade."],
  ],
  "luxury": [
    ["Private shopping assistant", "Remembers preferences and suggests pieces in your brand’s voice."],
    ["Client profiles", "Brings purchases and notes together before an advisor calls."],
    ["Visual search", "Lets a customer upload a photo and find the closest piece."],
    ["Translation", "Serves international clients in their own language."],
  ],
  "rmg": [
    ["Visual defect checks", "Looks for stitching and fabric faults from camera images."],
    ["Order risk warnings", "Flags orders likely to miss the shipment date."],
    ["Tech pack reading", "Pulls measurements and materials out of buyer files."],
    ["Demand planning", "Estimates material needs from past orders and the current pipeline."],
  ],
  "restaurant-food": [
    ["Order assistant", "Takes orders and table bookings by chat, any time."],
    ["Demand forecasting", "Estimates how much to prepare, so less is thrown away."],
    ["Menu suggestions", "Recommends add-ons that go with what was ordered."],
    ["Review summaries", "Shows what guests keep praising or complaining about."],
  ],
  "enterprise": [
    ["Company knowledge search", "Finds the answer across policies and files, respecting who may see what."],
    ["Document processing", "Reads invoices, forms and contracts into your systems."],
    ["Approval agents", "Prepares requests and routes them; people still approve."],
    ["Report drafts", "Writes the weekly summary from live data."],
  ],
  "oil-gas": [
    ["Equipment failure warnings", "Watches sensor readings and flags unusual behaviour early."],
    ["Field report reading", "Turns handwritten and PDF reports into searchable data."],
    ["Safety document search", "Finds the right procedure in seconds, with the source page."],
    ["Production forecasting", "Estimates output from past well and plant data."],
  ],
  "renewable-energy": [
    ["Output forecasting", "Estimates generation from weather and site history."],
    ["Fault detection", "Spots panels or turbines producing less than they should."],
    ["Quote assistant", "Collects roof and usage details and drafts a first estimate."],
    ["Maintenance planning", "Orders site visits by what is losing the most power."],
  ],
  "power-utilities": [
    ["Demand forecasting", "Estimates load by area and time of day."],
    ["Outage assistant", "Answers outage questions and logs reports automatically."],
    ["Unusual usage alerts", "Flags meter readings that suggest a fault or theft."],
    ["Bill explanations", "Tells a customer in plain words why this bill changed."],
  ],
  "manufacturing": [
    ["Visual quality checks", "Catches defects from camera images on the line."],
    ["Failure warnings", "Flags machines likely to stop before they do."],
    ["Production planning", "Suggests a schedule from orders, stock and machine time."],
    ["Shift report summaries", "Turns shift logs into one page for managers."],
  ],
  "robotics": [
    ["Vision recognition", "Helps robots identify parts and their position."],
    ["Fleet monitoring", "Spots a robot behaving differently from the rest."],
    ["Log analysis", "Reads error logs and suggests the likely cause."],
    ["Plain-language commands", "Lets operators ask for status or tasks in normal words."],
  ],
  "aviation": [
    ["Maintenance record search", "Finds past work on a part across years of records."],
    ["Parts forecasting", "Estimates which spares will be needed and when."],
    ["Passenger assistant", "Answers flight, baggage and change questions."],
    ["Manual search", "Gives crews the right page of the manual, with its source."],
  ],
  "maritime": [
    ["Port document reading", "Reads manifests and certificates into your system."],
    ["Arrival prediction", "Estimates arrival times from position and conditions."],
    ["Maintenance warnings", "Flags engine readings that are drifting."],
    ["Compliance reminders", "Tracks expiring certificates before an inspection does."],
  ],
  "construction": [
    ["Drawing and contract search", "Answers questions from project files, with the page it came from."],
    ["Site photo progress", "Compares photos over time to show what is done."],
    ["Cost estimate drafts", "Prepares a first estimate from your past projects."],
    ["Delay warnings", "Flags tasks likely to push back the handover."],
  ],
  "agriculture": [
    ["Crop disease check", "Identifies likely problems from a phone photo."],
    ["Yield forecasting", "Estimates harvest from field and weather history."],
    ["Irrigation advice", "Suggests when to water from soil and weather data."],
    ["Farmer assistant", "Answers questions in the local language."],
  ],
  "automotive": [
    ["Service booking assistant", "Books services and answers common questions."],
    ["Parts forecasting", "Estimates which parts each branch should stock."],
    ["Damage photo check", "Gives a first read of damage from customer photos."],
    ["Lead follow-up", "Replies to enquiries and reminds sales to call."],
  ],
};
