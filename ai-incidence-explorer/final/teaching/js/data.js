/*
 * data.js — GENERATED FILE. Do not edit by hand.
 * Built by pipeline/prep.py from the project workbook (1,234 classified incidents, 2018–2025).
 *
 * Shape:
 *   years          [2018 … 2025]
 *   totals         classified incidents per year (the denominator for all shares)
 *   unclassified   incidents without an MIT classification, per year
 *   domains[]      { key, name, short, intent: {Intentional, Unintentional, Other},
 *                    subs[]: { id, name, full, counts[8] } }
 *   evidence       { subdomainId: top 5 incidents by report count }
 *
 * Why a .js file and not .json? Browsers block fetch() for pages opened from
 * disk (file://), but a classic <script src> still loads. Defining a global
 * DATA constant keeps the page double-clickable.
 */
const DATA = {
 "years": [
  2018,
  2019,
  2020,
  2021,
  2022,
  2023,
  2024,
  2025
 ],
 "totals": [
  45,
  44,
  90,
  79,
  105,
  169,
  292,
  410
 ],
 "unclassified": [
  1,
  0,
  1,
  1,
  1,
  5,
  7,
  39
 ],
 "domains": [
  {
   "key": "mal",
   "name": "Malicious actors & misuse",
   "short": "Malicious actors",
   "subs": [
    {
     "id": "mal-0",
     "name": "Cyberattacks, weapons & mass harm",
     "full": "Cyberattacks, weapon development or use, and mass harm",
     "counts": [
      0,
      0,
      1,
      0,
      1,
      1,
      2,
      9
     ]
    },
    {
     "id": "mal-1",
     "name": "Disinformation, surveillance & influence at scale",
     "full": "Disinformation, surveillance, and influence at scale",
     "counts": [
      0,
      2,
      6,
      3,
      6,
      21,
      50,
      38
     ]
    },
    {
     "id": "mal-2",
     "name": "Fraud, scams & targeted manipulation",
     "full": "Fraud, scams, and targeted manipulation",
     "counts": [
      1,
      3,
      9,
      4,
      13,
      43,
      103,
      190
     ]
    }
   ],
   "intent": {
    "Intentional": 484,
    "Unintentional": 21,
    "Other": 1
   }
  },
  {
   "key": "mis",
   "name": "Misinformation",
   "short": "Misinformation",
   "subs": [
    {
     "id": "mis-0",
     "name": "False or misleading information",
     "full": "False or misleading information",
     "counts": [
      0,
      1,
      5,
      3,
      10,
      35,
      50,
      66
     ]
    },
    {
     "id": "mis-1",
     "name": "Pollution of information ecosystem",
     "full": "Pollution of information ecosystem and loss of consensus reality",
     "counts": [
      0,
      1,
      0,
      1,
      1,
      0,
      1,
      0
     ]
    }
   ],
   "intent": {
    "Unintentional": 118,
    "Intentional": 52,
    "Other": 4
   }
  },
  {
   "key": "hci",
   "name": "Human–computer interaction",
   "short": "Human–computer",
   "subs": [
    {
     "id": "hci-0",
     "name": "Loss of human agency and autonomy",
     "full": "Loss of human agency and autonomy",
     "counts": [
      0,
      0,
      0,
      2,
      0,
      0,
      1,
      0
     ]
    },
    {
     "id": "hci-1",
     "name": "Overreliance and unsafe use",
     "full": "Overreliance and unsafe use",
     "counts": [
      1,
      1,
      0,
      4,
      5,
      5,
      3,
      18
     ]
    }
   ],
   "intent": {
    "Unintentional": 31,
    "Intentional": 9
   }
  },
  {
   "key": "soc",
   "name": "Socioeconomic & environmental harms",
   "short": "Socioeconomic",
   "subs": [
    {
     "id": "soc-0",
     "name": "Competitive dynamics",
     "full": "Competitive dynamics",
     "counts": [
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      0
     ]
    },
    {
     "id": "soc-1",
     "name": "Devaluation of human effort",
     "full": "Economic and cultural devaluation of human effort",
     "counts": [
      0,
      0,
      0,
      0,
      1,
      0,
      1,
      2
     ]
    },
    {
     "id": "soc-2",
     "name": "Environmental harm",
     "full": "Environmental harm",
     "counts": [
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      0
     ]
    },
    {
     "id": "soc-3",
     "name": "Governance failure",
     "full": "Governance failure",
     "counts": [
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0
     ]
    },
    {
     "id": "soc-4",
     "name": "Inequality & decline in job quality",
     "full": "Increased inequality and decline in employment quality",
     "counts": [
      0,
      0,
      0,
      1,
      0,
      1,
      1,
      0
     ]
    },
    {
     "id": "soc-5",
     "name": "Power centralization & unfair distribution",
     "full": "Power centralization and unfair distribution of benefits",
     "counts": [
      2,
      0,
      0,
      1,
      0,
      0,
      0,
      1
     ]
    }
   ],
   "intent": {
    "Intentional": 11,
    "Unintentional": 3
   }
  },
  {
   "key": "pri",
   "name": "Privacy & security",
   "short": "Privacy & security",
   "subs": [
    {
     "id": "pri-0",
     "name": "AI system security vulnerabilities & attacks",
     "full": "AI system security vulnerabilities and attacks",
     "counts": [
      0,
      1,
      0,
      0,
      2,
      3,
      3,
      5
     ]
    },
    {
     "id": "pri-1",
     "name": "Compromise of privacy",
     "full": "Compromise of privacy by obtaining, leaking or correctly inferring sensitive information",
     "counts": [
      5,
      5,
      5,
      5,
      8,
      9,
      14,
      19
     ]
    }
   ],
   "intent": {
    "Intentional": 41,
    "Unintentional": 40,
    "Other": 3
   }
  },
  {
   "key": "dis",
   "name": "Discrimination & toxicity",
   "short": "Discrimination",
   "subs": [
    {
     "id": "dis-0",
     "name": "Exposure to toxic content",
     "full": "Exposure to toxic content",
     "counts": [
      3,
      4,
      4,
      7,
      10,
      12,
      17,
      21
     ]
    },
    {
     "id": "dis-1",
     "name": "Unequal performance across groups",
     "full": "Unequal performance across groups",
     "counts": [
      2,
      4,
      9,
      3,
      5,
      1,
      6,
      1
     ]
    },
    {
     "id": "dis-2",
     "name": "Unfair discrimination & misrepresentation",
     "full": "Unfair discrimination and misrepresentation",
     "counts": [
      9,
      8,
      19,
      8,
      10,
      11,
      7,
      3
     ]
    }
   ],
   "intent": {
    "Unintentional": 151,
    "Intentional": 33
   }
  },
  {
   "key": "saf",
   "name": "AI system safety, failures & limitations",
   "short": "AI system safety",
   "subs": [
    {
     "id": "saf-0",
     "name": "Lack of capability or robustness",
     "full": "Lack of capability or robustness",
     "counts": [
      21,
      14,
      31,
      36,
      31,
      27,
      32,
      37
     ]
    },
    {
     "id": "saf-1",
     "name": "Lack of transparency or interpretability",
     "full": "Lack of transparency or interpretability",
     "counts": [
      1,
      0,
      0,
      1,
      1,
      0,
      0,
      0
     ]
    }
   ],
   "intent": {
    "Unintentional": 214,
    "Intentional": 13,
    "Other": 5
   }
  }
 ],
 "evidence": {
  "mal-0": [
   {
    "id": 1487,
    "year": 2025,
    "title": "ChatGPT Was Alleged to Have Aided Planning of Florida State University Mass Shooting",
    "reports": 46
   },
   {
    "id": 443,
    "year": 2022,
    "title": "ChatGPT Abused to Develop Malicious Softwares",
    "reports": 25
   },
   {
    "id": 672,
    "year": 2024,
    "title": "'Lavender' and 'The Gospel' AI Systems Reportedly Used in Gaza Targeting Operations with Civilian Harm Allegations",
    "reports": 9
   },
   {
    "id": 886,
    "year": 2024,
    "title": "ChatGPT Reportedly Referenced During Las Vegas Cybertruck Explosion Planning",
    "reports": 5
   },
   {
    "id": 1015,
    "year": 2025,
    "title": "Reported Darknet Launch of Xanthorox AI Introduces Autonomous Cyberattack Platform",
    "reports": 3
   }
  ],
  "mal-1": [
   {
    "id": 701,
    "year": 2024,
    "title": "American Asylum Seeker John Mark Dougan in Russia Reportedly Spreads Disinformation via AI Tools and Fake News Network",
    "reports": 36
   },
   {
    "id": 1263,
    "year": 2025,
    "title": "Chinese State-Linked Operator (GTG-1002) Reportedly Uses Claude Code for Autonomous Cyber Espionage",
    "reports": 34
   },
   {
    "id": 968,
    "year": 2022,
    "title": "'Pravda' Network, Successor to 'Portal Kombat,' Allegedly Seeding AI Models with Kremlin Disinformation",
    "reports": 27
   },
   {
    "id": 544,
    "year": 2023,
    "title": "Alleged Use of Purportedly AI-Generated and Manipulated Media to Misrepresent Candidates and Disrupt Turkey's 2023 Presidential Election",
    "reports": 22
   },
   {
    "id": 824,
    "year": 2024,
    "title": "Purported Deepfake Allegedly Misattributes Claims to Former Student in Attack on Vice-Presidential Candidate Tim Walz",
    "reports": 16
   }
  ],
  "mal-2": [
   {
    "id": 597,
    "year": 2023,
    "title": "Female Students at Westfield High School in New Jersey Reportedly Targeted with Deepfake Nudes",
    "reports": 57
   },
   {
    "id": 1118,
    "year": 2021,
    "title": "Ongoing Purported AI-Assisted Identity Fraud Enables Unauthorized Access to Western Companies by North Korean IT Workers",
    "reports": 41
   },
   {
    "id": 632,
    "year": 2024,
    "title": "Significant Increase in Deepfake Nudes of Taylor Swift Circulating on Social Media",
    "reports": 31
   },
   {
    "id": 634,
    "year": 2024,
    "title": "Alleged Deepfake CFO Scam Reportedly Costs Multinational Engineering Firm Arup $25 Million",
    "reports": 30
   },
   {
    "id": 626,
    "year": 2023,
    "title": "Social Media Scammers Used Deepfakes of Taylor Swift and Several Other Celebrities in Fraudulent Le Creuset Cookware Giveaways",
    "reports": 30
   }
  ],
  "mis-0": [
   {
    "id": 541,
    "year": 2023,
    "title": "ChatGPT Reportedly Produced False Court Case Law Presented by Legal Counsel in Court",
    "reports": 58
   },
   {
    "id": 616,
    "year": 2023,
    "title": "Sports Illustrated Is Alleged to Have Used AI to Invent Fake Authors and Their Articles",
    "reports": 43
   },
   {
    "id": 645,
    "year": 2024,
    "title": "Seeming Pattern of Gemini Bias and Sociotechnical Training Failures Harm Google's Reputation",
    "reports": 35
   },
   {
    "id": 1072,
    "year": 2025,
    "title": "Grok Chatbot Reportedly Inserted Content About South Africa and 'White Genocide' in Unrelated User Queries",
    "reports": 22
   },
   {
    "id": 543,
    "year": 2023,
    "title": "Purported AI-Generated Image of Explosion Near Pentagon Reportedly Triggers Brief Market Dip and Public Confusion",
    "reports": 17
   }
  ],
  "mis-1": [
   {
    "id": 202,
    "year": 2021,
    "title": "Korean Politician Employed Deepfake as Campaign Representative",
    "reports": 5
   },
   {
    "id": 684,
    "year": 2024,
    "title": "Google Books Appears to Be Indexing Works Written by AI",
    "reports": 1
   },
   {
    "id": 562,
    "year": 2022,
    "title": "Uptick in Low-Quality AI-Produced Content Degraded Publishers' Submission Management",
    "reports": 1
   },
   {
    "id": 522,
    "year": 2019,
    "title": "Facebook Political Ad Delivery Algorithms Inferred Users' Political Alignment, Inhibiting Political Campaigns' Reach",
    "reports": 1
   }
  ],
  "hci-0": [
   {
    "id": 854,
    "year": 2024,
    "title": "Waymo Driverless Taxi Allegedly Stalled During Pedestrian Harassment Incident in San Francisco",
    "reports": 8
   },
   {
    "id": 207,
    "year": 2021,
    "title": "Hawaii Police Deployed Robot Dog to Patrol a Homeless Encampment",
    "reports": 4
   },
   {
    "id": 141,
    "year": 2021,
    "title": "California Police Turned on Music to Allegedly Trigger Instagram’s DCMA to Avoid Being Live-Streamed",
    "reports": 0
   }
  ],
  "hci-1": [
   {
    "id": 826,
    "year": 2024,
    "title": "Character.ai Chatbot Allegedly Influenced Teen User Toward Suicide Amid Claims of Missing Guardrails",
    "reports": 38
   },
   {
    "id": 67,
    "year": 2018,
    "title": "Sleeping Driver on Tesla AutoPilot",
    "reports": 23
   },
   {
    "id": 482,
    "year": 2023,
    "title": "Vanderbilt Peabody Office's Purportedly ChatGPT-Drafted Message About Michigan State Shooting Reportedly Drew Student Backlash",
    "reports": 20
   },
   {
    "id": 1192,
    "year": 2025,
    "title": "16-Year-Old Allegedly Received Suicide Method Guidance from ChatGPT Before Death",
    "reports": 9
   },
   {
    "id": 436,
    "year": 2022,
    "title": "Tesla Driver Put Car on Autopilot Before Falling Asleep in Germany",
    "reports": 9
   }
  ],
  "soc-0": [
   {
    "id": 191,
    "year": 2020,
    "title": "Korean Internet Portal Giant Naver Manipulated Shopping and Video Search Algorithms to Favor In-House Services",
    "reports": 2
   }
  ],
  "soc-1": [
   {
    "id": 627,
    "year": 2024,
    "title": "Unauthorized AI Impersonation of George Carlin Used in Comedy Special",
    "reports": 8
   },
   {
    "id": 1282,
    "year": 2025,
    "title": "Reported Disqualification of Two Books from the Ockham New Zealand Book Awards Due to Alleged AI-Generated Cover Art",
    "reports": 6
   },
   {
    "id": 1294,
    "year": 2025,
    "title": "The New York Times Sued Perplexity for Allegedly Using Copyrighted Content and Generating False Attributions",
    "reports": 6
   },
   {
    "id": 369,
    "year": 2022,
    "title": "GAN Artwork Won First Place at State Fair Competition",
    "reports": 1
   }
  ],
  "soc-2": [
   {
    "id": 1144,
    "year": 2024,
    "title": "xAI Allegedly Operates Unpermitted Methane Turbines in Memphis to Power Supercomputer Colossus to Train Grok",
    "reports": 9
   }
  ],
  "soc-3": [
   {
    "id": 252,
    "year": 2022,
    "title": "Remotely Operated Taser-Armed Drones Proposed by Taser Manufacturer as Defense for School Shootings in the US",
    "reports": 1
   }
  ],
  "soc-4": [
   {
    "id": 450,
    "year": 2021,
    "title": "Kenyan Data Annotators Allegedly Exposed to Graphic Content for OpenAI's AI",
    "reports": 8
   },
   {
    "id": 833,
    "year": 2024,
    "title": "Polish Radio Station Replaces Human Hosts with AI-Generated Presenters to Simulate Interviewing Deceased Poet Wisława Szymborska",
    "reports": 2
   },
   {
    "id": 549,
    "year": 2023,
    "title": "Fast Food Chains' AI Chatbots Failed to Assist Job Applicants with Scheduling Interviews",
    "reports": 1
   }
  ],
  "soc-5": [
   {
    "id": 435,
    "year": 2021,
    "title": "Coupang Allegedly Tweaked Search Algorithms to Boost Own Products",
    "reports": 4
   },
   {
    "id": 251,
    "year": 2018,
    "title": "Amazon Allegedly Tweaked Search Algorithm to Boost Its Own Products",
    "reports": 3
   },
   {
    "id": 1001,
    "year": 2025,
    "title": "LLM Scrapers Allegedly Target Multiple Open Source Projects Disrupting the FOSS Ecosystem",
    "reports": 2
   },
   {
    "id": 403,
    "year": 2018,
    "title": "Gmail’s Inbox Sorting System Reportedly Reduced Visibility of Political Emails and Campaign Calls-to-Action",
    "reports": 2
   }
  ],
  "pri-0": [
   {
    "id": 842,
    "year": 2024,
    "title": "Reportedly Hacked AI-Powered Robot Vacuums Allegedly Used for Surveillance and Harassment",
    "reports": 16
   },
   {
    "id": 1158,
    "year": 2025,
    "title": "Alleged Malicious Wiping Command Found in Amazon Q AI Assistant",
    "reports": 4
   },
   {
    "id": 352,
    "year": 2022,
    "title": "GPT-3-Based Twitter Bot Hijacked Using Prompt Injection Attacks",
    "reports": 4
   },
   {
    "id": 372,
    "year": 2022,
    "title": "Users Reported Security Issues with Google Pixel 6a's Fingerprint Unlocking",
    "reports": 3
   },
   {
    "id": 1171,
    "year": 2025,
    "title": "Reported Hack of Tea Dating App Compromises Data from Purportedly AI-Supported Identity and Image Checks",
    "reports": 2
   }
  ],
  "pri-1": [
   {
    "id": 1069,
    "year": 2025,
    "title": "Purported Graphite Spyware Linked to Paragon Solutions Allegedly Deployed Against Journalists and Civil Society Workers",
    "reports": 33
   },
   {
    "id": 430,
    "year": 2022,
    "title": "Lawyers Denied Entry to Performance Venue by Facial Recognition",
    "reports": 21
   },
   {
    "id": 1075,
    "year": 2025,
    "title": "New Orleans Police Reportedly Used Real-Time Facial Recognition Alerts Supplied by Project NOLA Despite Local Ordinance",
    "reports": 15
   },
   {
    "id": 1070,
    "year": 2025,
    "title": "Serviceaide AI Platform Implicated in Health Data Exposure Affecting 483,000 Catholic Health Patients",
    "reports": 14
   },
   {
    "id": 688,
    "year": 2024,
    "title": "Scarlett Johansson Alleges OpenAI's Sky Imitates Her Voice Without Licensing",
    "reports": 14
   }
  ],
  "dis-0": [
   {
    "id": 1146,
    "year": 2025,
    "title": "Grok Chatbot Reportedly Posts Antisemitic Statements Praising Hitler on X",
    "reports": 34
   },
   {
    "id": 1329,
    "year": 2025,
    "title": "Grok Reportedly Generated and Distributed Nonconsensual Sexualized Images of Adults and Minors in X Replies",
    "reports": 28
   },
   {
    "id": 624,
    "year": 2023,
    "title": "Child Sexual Abuse Material Taints Image Generators",
    "reports": 18
   },
   {
    "id": 420,
    "year": 2022,
    "title": "Users Bypassed ChatGPT's Content Filters with Ease",
    "reports": 11
   },
   {
    "id": 106,
    "year": 2020,
    "title": "Korean Chatbot Luda Reportedly Made Offensive Remarks Towards Minority Groups in South Korea",
    "reports": 11
   }
  ],
  "dis-1": [
   {
    "id": 74,
    "year": 2020,
    "title": "Detroit Police Allegedly Wrongfully Arrested Black Man Due to Purportedly Faulty Facial Recognition Technology",
    "reports": 11
   },
   {
    "id": 440,
    "year": 2022,
    "title": "Louisiana Police Wrongfully Arrested Black Man Using False Face Match",
    "reports": 6
   },
   {
    "id": 138,
    "year": 2020,
    "title": "University of Illinois' Proctorio Remote-Proctoring Deployment Reportedly Raised Student Rights Concerns",
    "reports": 6
   },
   {
    "id": 189,
    "year": 2019,
    "title": "Opaque Fraud Detection Algorithm by the UK’s Department of Work and Pensions Allegedly Discriminated against People with Disabilities",
    "reports": 6
   },
   {
    "id": 738,
    "year": 2024,
    "title": "Department for Work and Pensions (DWP) Algorithm Wrongly Flags 200,000 for Housing Benefit Fraud",
    "reports": 5
   }
  ],
  "dis-2": [
   {
    "id": 633,
    "year": 2024,
    "title": "Nine Network's AI Alters Lawmaker Georgie Purcell's Image Inappropriately",
    "reports": 17
   },
   {
    "id": 619,
    "year": 2023,
    "title": "Rite Aid Facial Recognition Disproportionately Misidentified Minority Shoppers as Shoplifters",
    "reports": 14
   },
   {
    "id": 611,
    "year": 2021,
    "title": "UK Government AI Allegedly Targets Disproportionate Numbers of Certain Nationals for Fraud Review",
    "reports": 13
   },
   {
    "id": 127,
    "year": 2020,
    "title": "Microsoft’s Algorithm Allegedly Selected Photo of the Wrong Mixed-Race Person Featured in a News Story",
    "reports": 12
   },
   {
    "id": 374,
    "year": 2020,
    "title": "UK Ofqual's Algorithm Disproportionately Provided Lower Grades Than Teachers' Assessments",
    "reports": 8
   }
  ],
  "saf-0": [
   {
    "id": 545,
    "year": 2023,
    "title": "Chatbot Tessa gives unauthorized diet advice to users seeking help for eating disorders",
    "reports": 46
   },
   {
    "id": 1145,
    "year": 2025,
    "title": "MyPillow Defense Lawyers in Coomer v. Lindell Reportedly Sanctioned for Filing Court Document Allegedly Containing AI-Generated Legal Citations",
    "reports": 26
   },
   {
    "id": 41,
    "year": 2018,
    "title": "All Image Captions Produced are Violent",
    "reports": 26
   },
   {
    "id": 4,
    "year": 2018,
    "title": "Uber AV Killed Pedestrian in Arizona",
    "reports": 25
   },
   {
    "id": 36,
    "year": 2018,
    "title": "Picture of Woman on Side of Bus Shamed for Jaywalking",
    "reports": 24
   }
  ],
  "saf-1": [
   {
    "id": 355,
    "year": 2018,
    "title": "Uber Allegedly Wrongfully Accused Drivers of Fraud via Automated Systems",
    "reports": 5
   },
   {
    "id": 203,
    "year": 2022,
    "title": "Uber Launched Opaque Algorithm That Changes Drivers' Payments in the US",
    "reports": 3
   },
   {
    "id": 137,
    "year": 2021,
    "title": "Israeli Tax Authority Reportedly Used an Opaque Automated System to Issue a Fine, Declining to Explain or Disclose the Underlying Calculation",
    "reports": 1
   }
  ]
 }
};
