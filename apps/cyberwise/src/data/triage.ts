// Inbox Triage: a short adaptive round at the end of each day.
// Five difficulty levels. Each email is phishing or legitimate, and carries the
// "tells" that explain the verdict. Learners choose to Trust, Delete, or Report.

export type TriageAction = 'trust' | 'delete' | 'report';

export interface TriageEmail {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  isPhishing: boolean;
  from: string;
  replyTo?: string;
  to: string;
  subject: string;
  body: string;
  timestamp: string;
  attachments?: string[];
  verdict: string;
  tells: string[];
}

export const TRIAGE_PER_DAY = 3;
export const TRIAGE_MAX_LEVEL = 5;
export const TRIAGE_START_LEVEL = 1;

export const LEVEL_NAMES: Record<number, string> = {
  1: 'Obvious',
  2: 'Plausible',
  3: 'Targeted',
  4: 'Polished',
  5: 'Expert',
};

// Score changes per action. Reporting phishing is the behavior the company most needs.
export const TRIAGE_POINTS = {
  phishing: { report: 3, delete: 1, trust: -6 },
  legit: { trust: 1, report: 0, delete: -2 },
} as const;

export const triageOutcome = (email: TriageEmail, action: TriageAction) => {
  const points = email.isPhishing ? TRIAGE_POINTS.phishing[action] : TRIAGE_POINTS.legit[action];
  const correct = email.isPhishing ? action !== 'trust' : action === 'trust';
  const best = email.isPhishing ? action === 'report' : action === 'trust';
  let headline: string;
  let detail: string;
  if (email.isPhishing) {
    if (action === 'report') {
      headline = 'Caught and reported';
      detail = 'Reporting lets the security team pull this message from every inbox and block the sender before someone else clicks.';
    } else if (action === 'delete') {
      headline = 'Caught, but not reported';
      detail = 'You kept yourself safe, but deleting quietly means nobody else gets warned. Attackers rarely send to just one person.';
    } else {
      headline = 'This one got through';
      detail = "Trusting this message is exactly what the sender was counting on.";
    }
  } else if (action === 'trust') {
    headline = 'Correct, this one is legitimate';
    detail = 'Knowing what normal looks like is half of spotting what isn\'t.';
  } else if (action === 'report') {
    headline = 'False alarm';
    detail = 'This one was real. A false alarm costs the security team a few minutes, which is far better than missing a real attack, but learning what legitimate mail looks like keeps your reports sharp.';
  } else {
    headline = 'You deleted a real email';
    detail = 'This was legitimate work mail. Deleting it means missing something you actually needed.';
  }
  return { points, correct, best, headline, detail };
};

export const TRIAGE_EMAILS: TriageEmail[] = [
  // ---------------- Level 1: Obvious ----------------
  {
    id: 't1_payroll_gmail',
    level: 1,
    isPhishing: true,
    from: 'NovaTech Payroll <payroll.novatech@gmail.com>',
    to: 'you@novatech.com',
    subject: 'YOUR SALARY IS ON HOLD!!!',
    body: `Dear Valued Employe,

Your salary payment has been put on hold due to a error in your bank informations. Kindly update you details within 24 hour to avoid delay.

Update here: https://bit.ly/nt-payroll-fix

Payroll Departmant`,
    timestamp: '9:02 AM',
    verdict: 'Phishing',
    tells: [
      'A company payroll team would never send from a free Gmail address.',
      'Spelling and grammar mistakes throughout.',
      'A shortened link hides where it really goes.',
      'Threatens your pay to rush you.',
    ],
  },
  {
    id: 't1_lottery',
    level: 1,
    isPhishing: true,
    from: 'International Prize Board <claims@global-lotto-winners.biz>',
    to: 'you@novatech.com',
    subject: 'Congratulations! You have won $2,500,000',
    body: `Your email address was selected in our annual international draw. To release your winnings, reply with your full name, home address, date of birth, and bank account number.

A small processing fee of $250 is required before transfer.`,
    timestamp: '9:15 AM',
    verdict: 'Phishing',
    tells: [
      "You can't win a lottery you never entered.",
      'Asks for personal and banking details by email.',
      'Demands a fee to release money, a classic advance-fee scam.',
    ],
  },
  {
    id: 't1_welcome_lunch',
    level: 1,
    isPhishing: false,
    from: 'Sarah Chen <sarah.chen@novatech.com>',
    to: 'you@novatech.com',
    subject: 'Team lunch Wednesday',
    body: `Hi,

We're doing a small welcome lunch for you on Wednesday at 12:30 in the 4th floor kitchen. Nothing to prepare, just come hungry. Let me know if you have any dietary restrictions.

Sarah`,
    timestamp: '10:40 AM',
    verdict: 'Legitimate',
    tells: [
      'Comes from your manager on the real novatech.com domain.',
      'No links, no attachments, no request for information.',
      'Matches something you would expect in your first week.',
    ],
  },
  {
    id: 't1_parcel_fee',
    level: 1,
    isPhishing: true,
    from: 'Parcel Delivery <noreply@parcel-redelivery-center.info>',
    to: 'you@novatech.com',
    subject: 'Your package could not be delivered',
    body: `We attempted to deliver your package today but no one was available. Pay a $1.99 redelivery fee within 12 hours or your package will be returned to sender.

Pay now: http://parcel-redelivery-center.info/pay`,
    timestamp: '11:18 AM',
    verdict: 'Phishing',
    tells: [
      "Doesn't name a real carrier, a tracking number, or what was shipped.",
      'A tiny fee is a common way to collect card numbers.',
      'Unfamiliar .info domain and an unencrypted http link.',
    ],
  },

  // ---------------- Level 2: Plausible ----------------
  {
    id: 't2_mailbox_quota',
    level: 2,
    isPhishing: true,
    from: 'NovaTech Service Desk <servicedesk@novatech-it.support>',
    to: 'you@novatech.com',
    subject: 'Mailbox storage at 98%',
    body: `Your mailbox has almost reached its storage limit. New messages will be rejected once you reach 100%.

To increase your quota, sign in below with your NovaTech credentials:
https://novatech-it.support/quota

NovaTech IT Service Desk`,
    timestamp: '8:47 AM',
    verdict: 'Phishing',
    tells: [
      'The domain is novatech-it.support, not novatech.com.',
      'Asks you to sign in through a link to fix a problem.',
      'IT increases storage on its own. It never needs your password to do it.',
    ],
  },
  {
    id: 't2_shared_doc',
    level: 2,
    isPhishing: true,
    from: 'Microsoft 365 <no-reply@micros0ft-365.com>',
    to: 'you@novatech.com',
    subject: 'Marcus Webb shared "Q4 Budget Final.xlsx" with you',
    body: `Marcus Webb has shared a file with you.

Q4 Budget Final.xlsx

Open: https://micros0ft-365.com/s/q4budget

You'll be asked to verify your account before viewing.`,
    timestamp: '9:30 AM',
    verdict: 'Phishing',
    tells: [
      'micros0ft uses a zero in place of the letter o.',
      'Real sharing links come from Microsoft\'s own domains and open in your existing session.',
      'A finance file is chosen because people are curious and want to open it.',
    ],
  },
  {
    id: 't2_maintenance',
    level: 2,
    isPhishing: false,
    from: 'NovaTech IT <it@novatech.com>',
    to: 'all-staff@novatech.com',
    subject: 'Planned maintenance this Saturday, 6-10 AM',
    body: `Email and VPN will be unavailable on Saturday from 6 to 10 AM while we apply security updates.

No action is needed from you. If anything still isn't working on Monday, call the help desk at ext. 4400.

NovaTech IT`,
    timestamp: '2:05 PM',
    verdict: 'Legitimate',
    tells: [
      'Sent from the real novatech.com domain.',
      'Says no action is needed and includes no links.',
      'Points you to an internal phone extension, not a website.',
    ],
  },
  {
    id: 't2_benefits',
    level: 2,
    isPhishing: false,
    from: 'NovaTech HR <benefits@novatech.com>',
    to: 'all-staff@novatech.com',
    subject: 'Open enrollment closes Friday',
    body: `Reminder: open enrollment for next year's benefits closes this Friday.

Review your options on the HR portal you normally use, or stop by the HR office on the 2nd floor with questions.

NovaTech HR`,
    timestamp: '3:20 PM',
    verdict: 'Legitimate',
    tells: [
      'From the real novatech.com domain.',
      'Sends you to the portal you already use instead of a link.',
      'Offers an in-person option, something attackers never do.',
    ],
  },

  // ---------------- Level 3: Targeted ----------------
  {
    id: 't3_gift_cards',
    level: 3,
    isPhishing: true,
    from: 'Sarah Chen <sarah.chen.novatech@outlook.com>',
    to: 'you@novatech.com',
    subject: 'Quick favor',
    body: `Are you at your desk? I'm stuck in back-to-back meetings and need a favor for a client thank-you. Can you pick up five $100 gift cards and send me the codes? I'll make sure you're reimbursed today.

Sent from my phone`,
    timestamp: '11:52 AM',
    verdict: 'Phishing',
    tells: [
      "Your manager's name, but a personal Outlook address.",
      'Gift card codes are untraceable cash. No real expense works this way.',
      '"Stuck in meetings" explains why you can\'t just call to check.',
    ],
  },
  {
    id: 't3_bank_change',
    level: 3,
    isPhishing: true,
    from: 'Accounts Payable <ap@novatech-corp.co>',
    to: 'you@novatech.com',
    subject: 'Updated bank details for Brightline Supplies',
    body: `Hi,

Brightline Supplies has moved banks. Please update their remittance details before Friday's payment run using the attached form. The old account will be closed at the end of the week.

Thanks,
Accounts Payable`,
    timestamp: '1:14 PM',
    attachments: ['Brightline_Bank_Update.pdf'],
    verdict: 'Phishing',
    tells: [
      'novatech-corp.co is a lookalike of novatech.com.',
      'A change of bank details is the most common setup for invoice fraud.',
      'Real changes are confirmed by phone, using a number you already have.',
    ],
  },
  {
    id: 't3_vendor_invoice',
    level: 3,
    isPhishing: false,
    from: 'Brightline Supplies <billing@brightlinesupplies.com>',
    to: 'you@novatech.com',
    subject: 'Invoice #4471 for November',
    body: `Hello,

Attached is invoice #4471 for November's order (PO 22-918). Payment terms are unchanged: net 30 to the account on file.

Thank you for your business,
Brightline Supplies Billing`,
    timestamp: '2:38 PM',
    attachments: ['Brightline_Invoice_4471.pdf'],
    verdict: 'Legitimate',
    tells: [
      "From the vendor's real domain, matching earlier invoices.",
      'References a real PO number and says payment details are unchanged.',
      'No urgency and no new instructions.',
    ],
  },
  {
    id: 't3_zoom_invite',
    level: 3,
    isPhishing: false,
    from: 'Zoom <no-reply@zoom.us>',
    to: 'you@novatech.com',
    subject: 'Marcus Webb has invited you to a meeting',
    body: `Marcus Webb is inviting you to a scheduled Zoom meeting.

Topic: Security onboarding walkthrough
Time: Thursday 10:00 AM Eastern

Join: https://zoom.us/j/84213307751`,
    timestamp: '4:10 PM',
    verdict: 'Legitimate',
    tells: [
      "Sent from Zoom's real domain, and the link goes to zoom.us.",
      "From a colleague, about something that's expected in your onboarding.",
      'Asks for nothing except joining a meeting.',
    ],
  },

  // ---------------- Level 4: Polished ----------------
  {
    id: 't4_docusign_subdomain',
    level: 4,
    isPhishing: true,
    from: 'DocuSign <dse@docusign.net.signing-review.com>',
    to: 'you@novatech.com',
    subject: 'Please review and sign: Mutual NDA - NovaTech',
    body: `Legal has sent you a document to review and sign.

Mutual NDA - NovaTech.pdf

REVIEW DOCUMENT: https://docusign.net.signing-review.com/envelope/7f3a

This envelope expires in 24 hours.`,
    timestamp: '9:05 AM',
    verdict: 'Phishing',
    tells: [
      'Read domains from the right: this one is signing-review.com, with "docusign.net" added in front to fool you.',
      'A short expiry window adds pressure.',
      "You weren't expecting an NDA from Legal.",
    ],
  },
  {
    id: 't4_reply_to',
    level: 4,
    isPhishing: true,
    from: 'Marcus Webb <marcus.webb@novatech.com>',
    replyTo: 'marcus.webb@novatech-mail.com',
    to: 'you@novatech.com',
    subject: 'Re: Security onboarding walkthrough',
    body: `Before Thursday, can you send me a list of the admin accounts you've been given access to so far? Just reply here, I want to make sure provisioning is right.

Marcus`,
    timestamp: '10:22 AM',
    verdict: 'Phishing',
    tells: [
      'The From line looks right, but replies go to novatech-mail.com, a different domain.',
      'Asks for a list of privileged accounts, a map for an attacker.',
      "Reuses a real meeting topic to look like part of an existing thread.",
    ],
  },
  {
    id: 't4_github_key',
    level: 4,
    isPhishing: false,
    from: 'GitHub <noreply@github.com>',
    to: 'you@novatech.com',
    subject: '[GitHub] A new SSH key was added to your account',
    body: `The following SSH key was added to your account:

NovaTech laptop
SHA256:Xk3...q9A

If you believe this key was added in error, you can remove it in your account settings.`,
    timestamp: '11:47 AM',
    verdict: 'Legitimate',
    tells: [
      "From GitHub's real domain.",
      'A normal security notice you would expect after setting up your laptop.',
      "Doesn't ask you to click anything. It points you to settings you can open yourself.",
    ],
  },
  {
    id: 't4_paystub',
    level: 4,
    isPhishing: false,
    from: 'NovaTech Payroll <payroll@novatech.com>',
    to: 'you@novatech.com',
    subject: 'Your pay stub is ready',
    body: `Your pay stub for this period is ready. Sign in to the payroll app the way you usually do to view it.

Reminder: we never send pay stubs as attachments or ask for your password by email.

NovaTech Payroll`,
    timestamp: '3:00 PM',
    verdict: 'Legitimate',
    tells: [
      'From the real novatech.com domain.',
      'No link and no attachment. It tells you to go there yourself.',
      'Even reminds you what a real payroll email will never do.',
    ],
  },

  // ---------------- Level 5: Expert ----------------
  {
    id: 't5_thread_hijack',
    level: 5,
    isPhishing: true,
    from: 'Jordan Lee <jlee@brightlinesupplies.com>',
    to: 'you@novatech.com',
    subject: 'Re: Re: Q4 vendor review',
    body: `Thanks again for the call on Tuesday. As discussed, our remittance process has moved to a new portal. Please use the link below for this month's payment so it isn't delayed:

https://brightlinesupplies.com-payments.net/remit

Best,
Jordan`,
    timestamp: '9:41 AM',
    verdict: 'Phishing',
    tells: [
      'The sender looks real. Vendor accounts get compromised, and attackers reply inside real threads.',
      'The link is com-payments.net, not brightlinesupplies.com.',
      '"As discussed" invents a decision that was never made, to change where money goes.',
    ],
  },
  {
    id: 't5_lookalike_manager',
    level: 5,
    isPhishing: true,
    from: 'Sarah Chen <sarah.chen@novateck.com>',
    to: 'you@novatech.com',
    subject: 'Incident report before 3pm',
    body: `Can you send me Monday's incident report before my 3pm with the CISO? Just reply with it attached, I'm on my laptop between meetings.

Thanks,
Sarah`,
    timestamp: '1:26 PM',
    verdict: 'Phishing',
    tells: [
      'novateck.com is one letter off from novatech.com.',
      'Asks for a sensitive internal document by email reply.',
      'Plausible tone and timing. The only tell is the domain.',
    ],
  },
  {
    id: 't5_security_notice',
    level: 5,
    isPhishing: false,
    from: 'NovaTech Security <security@novatech.com>',
    to: 'all-staff@novatech.com',
    subject: 'Reminder: report suspicious email with the Report button',
    body: `We've seen an increase in invoice and gift card scams targeting staff this month.

If something feels off, use the Report button in your mail client. Don't forward suspicious messages to colleagues, and never reply to them.

Questions? Call the security desk at ext. 4410.

NovaTech Security`,
    timestamp: '2:15 PM',
    verdict: 'Legitimate',
    tells: [
      'From the real security@novatech.com address.',
      'Talks about phishing, which can feel suspicious, but asks you to do nothing risky.',
      'Directs you to built-in tools and an internal extension.',
    ],
  },
  {
    id: 't5_signin_alert',
    level: 5,
    isPhishing: false,
    from: 'Okta <noreply@okta.com>',
    to: 'you@novatech.com',
    subject: 'New sign-in to your NovaTech account',
    body: `We noticed a new sign-in to your NovaTech account.

Browser: Chrome on Windows
Location: Boston, MA
Time: Today, 8:58 AM

If this was you, no action is needed. If it wasn't, contact NovaTech IT at ext. 4400.`,
    timestamp: '9:00 AM',
    verdict: 'Legitimate',
    tells: [
      "From the identity provider's real domain.",
      'Matches your own sign-in this morning.',
      'No link. If something is wrong, it sends you to IT by phone.',
    ],
  },
];

// Adaptive selection: next unused email at the current level, falling back to the nearest level.
export const pickTriageEmail = (level: number, usedIds: string[]): TriageEmail | null => {
  for (let d = 0; d < TRIAGE_MAX_LEVEL; d++) {
    for (const l of [level - d, level + d]) {
      const pool = TRIAGE_EMAILS.filter((e) => e.level === l && !usedIds.includes(e.id));
      if (pool.length) return pool[0];
    }
  }
  return null;
};
