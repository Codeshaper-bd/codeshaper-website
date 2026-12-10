/**
 * The industry page as a diagnosis (owner, 10 Dec 2026). One design, many
 * industries: each industry's page is an ordered list of sections from a fixed
 * library. The list and every word come from CMS › Industries › Page sections
 * (synced into details.json); the entries below are the fallback and the seed.
 *
 * Rules: example screens are always labelled as examples, every research
 * number carries a source that was read, nothing is worded as our own result.
 */

export type Tone = "done" | "person" | "wait";

/** An example screen of what gets built, drawn in HTML. Four kinds cover most industries. */
export type Screen =
  | { kind: "inbox"; app: string; rows: { who: string; text: string; status: string; tone: Tone }[] }
  | { kind: "extract"; app: string; file: string; lines: string[]; fields: { label: string; value: string; check?: boolean }[]; action: string }
  | { kind: "draft"; app: string; title: string; meta: string; parts: { label: string; text: string; check?: string }[]; action: string }
  | { kind: "risk"; app: string; day: string; rows: { time: string; who: string; why: string; risk: "high" | "medium" | "low" }[]; action: string };

/** a moment in the day (the pain) and the thing we build for it (the fix) */
export type Module = { time: string; moment: string; pain: string; title: string; fix: string; screen: Screen };
export type Evidence = { value: string; label: string; source: { label: string; url: string } };
export type Segment = { name: string; text: string; /** index of the best first module */ start: number; photo?: string; alt?: string };
export type Phase = { when: string; title: string; text: string; get: string; need: string };

/** The section library. Order and choice come from the CMS; the page alternates backgrounds itself. */
export type StorySection =
  | { type: "cost"; title: string; question: string; answer: string; evidence: Evidence[]; dayLabel: string }
  | { type: "segments"; title?: string; items: Segment[] }
  | { type: "build"; title?: string; modules: Module[] }
  | { type: "flow"; title: string; lanes: [string, string, string]; steps: { lane: 0 | 1 | 2; title: string; text: string }[] }
  | { type: "value"; title?: string; unit: string; perDay: number; minutes: number; share: number }
  | { type: "plan"; title?: string; firstTask: string; phases?: Phase[] }
  | { type: "trust"; title: string; always: string[]; never: string[]; rules: string[] }
  | { type: "proof"; title?: string }
  | { type: "faq"; title?: string }
  | { type: "cta"; title?: string };

export type StoryPage = { headline: string; intro: string; sections: StorySection[]; faqs: { q: string; a: string }[] };

export const SECTION_TYPES = ["cost", "segments", "build", "flow", "value", "plan", "trust", "proof", "faq", "cta"] as const;

/** The quotable answer (for JSON-LD and llms-full.txt), from the "where the day goes" section. */
export function storyAnswer(page: StoryPage): { question: string; text: string } | undefined {
  const c = page.sections.find((s) => s.type === "cost");
  return c && c.type === "cost" ? { question: c.question, text: c.answer } : undefined;
}

/** The modules of the page's "what we build" section (the day timeline and segments point into it). */
export function storyModules(page: StoryPage): Module[] {
  const b = page.sections.find((s) => s.type === "build");
  return b && b.type === "build" ? b.modules : [];
}

/** Fallback and seed until the CMS has sections for the industry. */
export const INDUSTRY_STORY: Record<string, StoryPage> = {
  "healthcare": {
    "headline": "AI for healthcare: fewer missed visits, less paperwork.",
    "intro": "Booking assistants, form reading and visit note drafts for clinics and hospitals, with your staff approving everything that matters.",
    "sections": [
      {
        "type": "cost",
        "title": "Most of a clinic's day isn't care.",
        "question": "How can AI help a clinic or hospital?",
        "answer": "AI can take over the repeated admin around care: booking and reminding patients, reading intake forms, drafting visit notes and flagging likely no-shows. It does not diagnose. A person on your team approves anything that affects a patient.",
        "evidence": [
          {
            "value": "2 hrs",
            "label": "of computer and desk work for every hour doctors spend with patients",
            "source": {
              "label": "Annals of Internal Medicine, 2016",
              "url": "https://pubmed.ncbi.nlm.nih.gov/27595430/"
            }
          },
          {
            "value": "23%",
            "label": "of appointments are missed on average, across 105 studies",
            "source": {
              "label": "Health Policy, 2018",
              "url": "https://pubmed.ncbi.nlm.nih.gov/29482948/"
            }
          },
          {
            "value": "6.2 → 5.3",
            "label": "minutes of note writing per visit when 100 clinicians used an AI note tool",
            "source": {
              "label": "JAMA Network Open, 2025",
              "url": "https://pubmed.ncbi.nlm.nih.gov/40314951/"
            }
          }
        ],
        "dayLabel": "A day at a clinic front desk"
      },
      {
        "type": "segments",
        "items": [
          {
            "name": "Clinics and practices",
            "text": "Small teams where the front desk does everything. Booking and reminders give back the most time, fastest.",
            "start": 0,
            "photo": "/media/industries/segments/healthcare-clinics.jpg",
            "alt": "A doctor talking with a patient across a clinic desk"
          },
          {
            "name": "Hospitals and health systems",
            "text": "Many departments and many systems. We connect to what you already run and start in one department.",
            "start": 3,
            "photo": "/media/industries/segments/healthcare-hospitals.jpg",
            "alt": "A hospital ward with beds and curtains"
          },
          {
            "name": "Labs and imaging centres",
            "text": "Requests, referrals and results arrive in every format. Reading them into your system is the first win.",
            "start": 1,
            "photo": "/media/industries/segments/healthcare-labs.jpg",
            "alt": "A clinician reviewing scan images on a tablet"
          },
          {
            "name": "Telehealth and digital health",
            "text": "Your product is the visit. We build AI features into it: intake, booking and routing to the right clinician.",
            "start": 0,
            "photo": "/media/industries/segments/healthcare-telehealth.jpg",
            "alt": "A doctor on a video call with a patient on a laptop"
          }
        ]
      },
      {
        "type": "build",
        "modules": [
          {
            "time": "08:30",
            "moment": "Phones ring before the doors open",
            "pain": "Booking, moving and cancelling, one call at a time.",
            "title": "A booking assistant",
            "fix": "Patients book and reschedule by message at any hour. Anything medical goes straight to a person.",
            "screen": {
              "kind": "inbox",
              "app": "Front desk inbox",
              "rows": [
                {
                  "who": "Maria K.",
                  "text": "Can I move Thursday to the afternoon?",
                  "status": "Moved to 4:00",
                  "tone": "done"
                },
                {
                  "who": "James O.",
                  "text": "I need a check-up next week",
                  "status": "Booked Tue 10:30",
                  "tone": "done"
                },
                {
                  "who": "Aisha R.",
                  "text": "My chest has been hurting since yesterday",
                  "status": "Sent to nurse",
                  "tone": "person"
                },
                {
                  "who": "Tom B.",
                  "text": "Do you take my insurance?",
                  "status": "Waiting for staff",
                  "tone": "wait"
                },
                {
                  "who": "Lena S.",
                  "text": "Please cancel Friday, I'm travelling",
                  "status": "Cancelled, slot reopened",
                  "tone": "done"
                }
              ]
            }
          },
          {
            "time": "11:00",
            "moment": "Referral letters wait to be typed in",
            "pain": "Scans and forms retyped into the record by hand.",
            "title": "Form and referral reading",
            "fix": "A scan or photo becomes a filled patient record. Anything unclear is marked for someone to check.",
            "screen": {
              "kind": "extract",
              "app": "New referral",
              "file": "referral-letter.jpg",
              "lines": [
                "Dear colleague,",
                "I am referring the patient below",
                "for review of persistent knee pain.",
                "History: 3 months, worse on stairs."
              ],
              "fields": [
                {
                  "label": "Patient",
                  "value": "Daniel M."
                },
                {
                  "label": "Date of birth",
                  "value": "14 Mar 1979"
                },
                {
                  "label": "Referred by",
                  "value": "Dr. Hughes"
                },
                {
                  "label": "Reason",
                  "value": "Knee pain, 3 months"
                },
                {
                  "label": "Insurance no.",
                  "value": "Unclear in scan",
                  "check": true
                }
              ],
              "action": "Check and save"
            }
          },
          {
            "time": "14:00",
            "moment": "The 2:00 slot sits empty",
            "pain": "No-shows nobody saw coming.",
            "title": "No-show warnings",
            "fix": "Past visits show which appointments are likely to be missed, so the front desk can remind or call ahead.",
            "screen": {
              "kind": "risk",
              "app": "Tomorrow's list",
              "day": "Wednesday",
              "rows": [
                {
                  "time": "09:00",
                  "who": "R. Patel",
                  "why": "Missed 2 of last 4",
                  "risk": "high"
                },
                {
                  "time": "10:30",
                  "who": "S. Chen",
                  "why": "Booked 6 weeks ago",
                  "risk": "medium"
                },
                {
                  "time": "11:15",
                  "who": "A. Novak",
                  "why": "Confirmed yesterday",
                  "risk": "low"
                },
                {
                  "time": "14:00",
                  "who": "J. Rivera",
                  "why": "No reply to reminder",
                  "risk": "high"
                }
              ],
              "action": "Send reminders"
            }
          },
          {
            "time": "18:30",
            "moment": "Notes get written after closing",
            "pain": "The day's visits typed up at night.",
            "title": "Visit note drafts",
            "fix": "The visit becomes a draft note. The clinician corrects and signs it. Nothing is saved without them.",
            "screen": {
              "kind": "draft",
              "app": "Visit note",
              "title": "Follow-up visit",
              "meta": "Draft · not signed",
              "parts": [
                {
                  "label": "Reason",
                  "text": "Follow-up on blood pressure after medicine change."
                },
                {
                  "label": "History",
                  "text": "Home readings lower. Mild dizziness in the mornings."
                },
                {
                  "label": "Plan",
                  "text": "Keep current dose. Review in 4 weeks.",
                  "check": "Check the dose"
                }
              ],
              "action": "Edit and sign"
            }
          }
        ]
      },
      {
        "type": "flow",
        "title": "One booking, from message to visit.",
        "lanes": [
          "Patient",
          "AI assistant",
          "Your staff"
        ],
        "steps": [
          {
            "lane": 0,
            "title": "Sends a message",
            "text": "Website, app or chat, even at midnight."
          },
          {
            "lane": 1,
            "title": "Understands it",
            "text": "New visit, change or cancel."
          },
          {
            "lane": 1,
            "title": "Checks the calendar",
            "text": "Only real free slots, from your system."
          },
          {
            "lane": 2,
            "title": "Handles the unusual",
            "text": "Medical questions and exceptions."
          },
          {
            "lane": 1,
            "title": "Sends a reminder",
            "text": "The day before, one tap to confirm."
          },
          {
            "lane": 0,
            "title": "Comes in",
            "text": "Or frees the slot for someone else."
          }
        ]
      },
      {
        "type": "value",
        "unit": "booking calls and messages",
        "perDay": 40,
        "minutes": 4,
        "share": 50
      },
      {
        "type": "plan",
        "firstTask": "We sit with your front desk, follow booking from first call to visit, and check what your practice system lets us connect to."
      },
      {
        "type": "trust",
        "title": "Your patients' data stays under your control.",
        "always": [
          "Send the AI only the fields a task needs",
          "Store data where you choose: your servers or your cloud region",
          "Log every action: who asked, what the AI did, who approved",
          "Hand anything medical to a person"
        ],
        "never": [
          "Diagnose or advise on treatment",
          "Use your patients' data to train outside models",
          "Save to the record without a person checking"
        ],
        "rules": [
          "HIPAA",
          "GDPR",
          "Local health data laws"
        ]
      },
      {
        "type": "proof"
      },
      {
        "type": "faq"
      },
      {
        "type": "cta",
        "title": "Tell us the task that eats your day."
      }
    ],
    "faqs": [
      {
        "q": "Will AI make medical decisions?",
        "a": "No. We build it for admin work. Diagnosis and treatment stay with your clinicians, and the system hands anything medical to a person."
      },
      {
        "q": "Is patient data safe?",
        "a": "Before building we agree what the system may see, where data is stored and which outside AI service, if any, receives it. The rules that apply where you work, such as HIPAA or GDPR, are checked with your compliance team."
      },
      {
        "q": "Does it work with the software we already use?",
        "a": "Usually, if your system offers a way to connect such as an API or a data export. We check that first, before you commit to anything."
      },
      {
        "q": "Which task should a clinic start with?",
        "a": "Appointment booking and reminders. It is easy to check, carries little medical risk and your front desk feels the difference quickly."
      },
      {
        "q": "How much time does AI really save in healthcare?",
        "a": "It depends on the task. In a 2025 JAMA Network Open pilot with 100 clinicians, an AI note tool cut note writing from 6.2 to 5.3 minutes per appointment."
      },
      {
        "q": "What does it cost?",
        "a": "It depends on the task and your systems. We scope the first task and tell you the cost before any work starts."
      }
    ]
  }
};
