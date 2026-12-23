// Service desk sign-in scenarios (Dec 2026).
// Built from a real service desk playbook that was shared privately.
// All names are made up (Contoso). Facts were checked against Microsoft Learn.

const SRC = {
  "msCaTroubleshoot": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Troubleshoot sign-in problems with Conditional Access",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity/conditional-access/troubleshoot-conditional-access",
    "date": "Checked Dec 2026"
  },
  "msReportOnly": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "What is Conditional Access report-only mode?",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity/conditional-access/concept-conditional-access-report-only",
    "date": "Checked Dec 2026"
  },
  "msRemediate": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Remediate risks and unblock users",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/id-protection/howto-identity-protection-remediate-unblock",
    "date": "Checked Dec 2026"
  },
  "msRiskPolicies": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Configure and enable risk policies",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/id-protection/howto-identity-protection-configure-risk-policies",
    "date": "Checked Dec 2026"
  },
  "msBlockLocation": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Block access by location",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity/conditional-access/policy-block-by-location",
    "date": "Checked Dec 2026"
  },
  "msExclusionReviews": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Use access reviews to manage users excluded from Conditional Access policies",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/id-governance/conditional-access-exclusion",
    "date": "Checked Dec 2026"
  },
  "msTap": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Configure Temporary Access Pass to register passwordless authentication methods",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity/authentication/howto-authentication-temporary-access-pass",
    "date": "Checked Dec 2026"
  },
  "msAuthStrengths": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Conditional Access authentication strengths",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity/authentication/concept-authentication-strengths",
    "date": "Checked Dec 2026"
  },
  "msPlanCa": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Plan a Conditional Access deployment",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity/conditional-access/plan-conditional-access",
    "date": "Checked Dec 2026"
  }
};

const triage = {
  "isNew": true,
  "level": "simple",
  "addedOn": "Dec 2026",
  "title": "\"I can't sign in\": a five-step triage order for the service desk",
  "situation": "Contoso just switched several Conditional Access policies from report-only to on. The service desk is getting a wave of \"I can't sign in\" and \"I'm locked out\" calls, and new staff jump straight into the policies before checking anything simple.",
  "objective": "Give every analyst the same order of checks, so most tickets are solved in the first few minutes and only real policy problems reach the identity team.",
  "simpleSteps": [
    "Ask for the exact error, a screenshot if they can, the app and device (browser, Outlook, Teams or phone), and roughly what time it happened. An error code such as `AADSTS53003` often tells you where to jump.",
    "Rule out the plain causes first: account disabled, password expired, account locked after too many wrong passwords, or a typo in the username. None of these are Conditional Access.",
    "Check the user in **Identity Protection** under **Risky users** and **Risky sign-ins**. If they show Medium or High risk, a risk policy is the likely cause.",
    "Open **Entra ID > Monitoring & health > Sign-in logs**, filter on the user and the time, and open the failed sign-in. The **Conditional Access** tab shows which policy caused it.",
    "Look up what that policy requires, then follow the matching playbook. Escalate only if the fix needs a role or group change you aren't allowed to make."
  ],
  "investigation": [
    {
      "question": "Is this a Conditional Access problem at all?",
      "check": "The sign-in log entry: its failure reason and the Conditional Access status.",
      "interpretation": "A wrong password, a locked or disabled account, or an expired password is not Conditional Access. Fix that first."
    },
    {
      "question": "Which error code did the user see?",
      "check": "The code on the error screen or in the sign-in log.",
      "interpretation": "`53000` means the device isn't compliant, `53003` means a policy blocked access, and `53004` means MFA registration was blocked because of risk."
    }
  ],
  "decision": {
    "title": "Where to go next",
    "headers": [
      "What you find",
      "Most likely cause",
      "Next step"
    ],
    "rows": [
      [
        "Account locked, disabled or password expired",
        "Not Conditional Access",
        "Unlock, re-enable or reset as usual"
      ],
      [
        "User shows Medium or High risk",
        "A risk-based policy",
        "Use the risk playbooks"
      ],
      [
        "A policy shows Failure in the sign-in log",
        "That policy's requirement wasn't met",
        "Read the policy and follow its playbook"
      ]
    ]
  },
  "planning": {
    "scope": "All sign-in and lockout tickets after a Conditional Access change.",
    "stakeholders": [
      "Service desk",
      "Identity team",
      "Security team"
    ],
    "prerequisites": [
      "Reports Reader to open sign-in logs",
      "Read access to Identity Protection reports",
      "A short list of your policies and what each one requires"
    ],
    "pilot": "Give the order to two analysts for a week and compare how fast their tickets close.",
    "rollout": [
      "Add the five steps to your ticket template.",
      "Brief the desk before any policy goes from report-only to on.",
      "Review escalated tickets weekly to see which step was missed."
    ],
    "rollback": "This is a process change only, so nothing in the tenant needs undoing.",
    "monitoring": [
      "Time to resolve sign-in tickets",
      "Share of tickets escalated to the identity team"
    ],
    "risks": [
      {
        "risk": "Analysts skip to policies and miss a simple lockout.",
        "mitigation": "Make step 2 a required field in the ticket."
      }
    ]
  },
  "successCriteria": [
    "Most sign-in tickets are solved at steps 2 to 4.",
    "Escalations always include the sign-in log details."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Troubleshoot sign-in problems with Conditional Access",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/conditional-access/troubleshoot-conditional-access",
      "date": "Checked Dec 2026"
    }
  ],
  "communityNote": "Built from a real service desk playbook that was shared privately. Every name, group and number here is made up.",
  "learnCheck": {
    "status": "match",
    "note": "Learn says to find the failed sign-in in the sign-in logs and open the Conditional Access tab, and lists 53000, 53003 and 53004 with the meanings used here.",
    "title": "Troubleshoot sign-in problems with Conditional Access",
    "url": "https://learn.microsoft.com/entra/identity/conditional-access/troubleshoot-conditional-access"
  }
};

const whichPolicy = {
  "isNew": true,
  "level": "simple",
  "addedOn": "Dec 2026",
  "title": "Find exactly which Conditional Access policy blocked a sign-in",
  "situation": "A user at Contoso is blocked, and three admins each blame a different policy. Some of the policies in the list are still in report-only mode, which confuses everyone.",
  "objective": "Read one sign-in log entry and name the policy that actually caused the block, without guessing.",
  "simpleSteps": [
    "Sign in to the Microsoft Entra admin center as at least a **Reports Reader**.",
    "Go to **Entra ID > Monitoring & health > Sign-in logs**. Filter on the username and a short time window. Ask the user for the exact time, because logs fill up fast.",
    "Add the **Conditional Access** filter and set it to **Failure** to hide the noise.",
    "Open the matching sign-in and select the **Conditional Access** tab. Each policy shows a result: **Success**, **Failure** or **Not applied**.",
    "The policy marked **Failure** is the one that blocked or challenged the sign-in. A result that starts with **Report-only** only shows what would have happened. It did not block anyone.",
    "Select the policy name to open its settings, and check the **Troubleshooting and support** tab for a plain reason such as a non-compliant device.",
    "Copy the **Request ID**, **Correlation ID** and time. You need them for an escalation or a Microsoft support case."
  ],
  "investigation": [
    {
      "question": "Did a report-only policy cause this?",
      "check": "Results that start with Report-only on the Conditional Access tab.",
      "interpretation": "No. Report-only policies never block or prompt. Look for a policy that shows plain Failure."
    },
    {
      "question": "Why does a policy show Failure when the sign-in succeeded?",
      "check": "Whether the policy offers more than one way to pass, or is report-only.",
      "interpretation": "A policy can log Failure for one control while another control or policy still lets the user in. Read the overall sign-in status too."
    }
  ],
  "decision": {
    "title": "Reading the results",
    "headers": [
      "Result",
      "What it means",
      "Action"
    ],
    "rows": [
      [
        "Failure",
        "Policy applied and its requirement wasn't met",
        "This is your policy. Fix what it needs."
      ],
      [
        "Success",
        "Policy applied and was met",
        "Not the cause"
      ],
      [
        "Not applied",
        "User, app or condition didn't match",
        "Not the cause"
      ],
      [
        "Report-only: Failure",
        "Would have blocked, but didn't",
        "Not the cause today, but note it before that policy goes live"
      ]
    ]
  },
  "planning": {
    "scope": "Any blocked sign-in ticket.",
    "stakeholders": [
      "Service desk",
      "Identity team"
    ],
    "prerequisites": [
      "Reports Reader role",
      "User's username and the time of the failure"
    ],
    "pilot": "Practise on a test account blocked by a test policy.",
    "rollout": [
      "Add these steps to the desk knowledge base.",
      "Ask for the Request ID on every escalation."
    ],
    "rollback": "Nothing to roll back. This only reads logs.",
    "monitoring": [
      "Escalations that arrive without a Request ID"
    ],
    "risks": [
      {
        "risk": "Someone excludes the user from the wrong policy.",
        "mitigation": "Change only the policy that shows Failure, and only through the identity team."
      }
    ]
  },
  "successCriteria": [
    "Analysts name the blocking policy from the log in under five minutes.",
    "No one changes a report-only policy to fix a block it didn't cause."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Troubleshoot sign-in problems with Conditional Access",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/conditional-access/troubleshoot-conditional-access",
      "date": "Checked Dec 2026"
    },
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "What is Conditional Access report-only mode?",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/conditional-access/concept-conditional-access-report-only",
      "date": "Checked Dec 2026"
    }
  ],
  "communityNote": "Built from a real service desk playbook that was shared privately. Every name, group and number here is made up.",
  "learnCheck": {
    "status": "match",
    "note": "Learn lists the same path, the Conditional Access filter, the Troubleshooting and support tab, and says report-only results never block. It also asks for the request ID, time and date in support cases.",
    "title": "Troubleshoot sign-in problems with Conditional Access",
    "url": "https://learn.microsoft.com/entra/identity/conditional-access/troubleshoot-conditional-access"
  }
};

const highRisk = {
  "isNew": true,
  "level": "intermediate",
  "addedOn": "Dec 2026",
  "title": "Account blocked as high risk: unblock safely, or treat it as an incident",
  "situation": "Contoso blocks sign-ins and users at high risk. A sales manager calls to say \"it's me, please unblock me\". The account shows High user risk, and there is no way for the user to fix it themselves.",
  "objective": "Prove who is calling, decide whether the risk is real, and either clear it safely or contain a real compromise.",
  "simpleSteps": [
    "Confirm the caller's identity another way first, such as a call back to a number already on file or in person. Never trust the request alone, because an attacker can call too.",
    "Open **Identity Protection > Risky users**, find the user and read the **risk detections** and **risk history**. Note why they were flagged, such as leaked credentials, an anonymous IP address or impossible travel.",
    "Open **Risky sign-ins** for the same time and compare the IP address, location, device and app with what the user normally uses.",
    "If it's clearly a false alarm (known travel, a new but legitimate laptop), a **Security Operator** or higher selects **Confirm user safe** or **Dismiss user risk**.",
    "If there is any doubt, select **Confirm compromised**, reset the password, revoke sessions and tell the security team. This may be a live incident, not a routine unblock.",
    "After a real fix, check the user can sign in and complete MFA. Dismissing risk doesn't change the password, so tell the user to change it if the credentials might be exposed."
  ],
  "investigation": [
    {
      "question": "Is the caller really the user?",
      "check": "A call back to a known number, or an in-person check.",
      "interpretation": "If you can't verify them, stop. Don't unblock a high risk account on an unverified call."
    },
    {
      "question": "What raised the risk?",
      "check": "Risk detections on the user and the risky sign-ins around that time.",
      "interpretation": "Leaked credentials or a sign-in from an unknown device and country point to compromise. A sign-in from a new laptop at a known office points to a false alarm."
    }
  ],
  "decision": {
    "title": "What to do with the account",
    "headers": [
      "What you find",
      "Action",
      "Who"
    ],
    "rows": [
      [
        "Verified user, clear false alarm",
        "Confirm user safe or dismiss user risk",
        "Security Operator or higher"
      ],
      [
        "Credentials may be exposed",
        "Reset password and revoke sessions",
        "User Administrator or higher"
      ],
      [
        "Signs of attacker activity",
        "Confirm compromised, contain, raise an incident",
        "Security team"
      ]
    ]
  },
  "planning": {
    "scope": "Accounts blocked by a high user risk or high sign-in risk policy.",
    "stakeholders": [
      "Service desk",
      "Security operations",
      "The user's manager"
    ],
    "prerequisites": [
      "Entra ID P2 or Entra Suite for full Identity Protection",
      "Security Operator to dismiss risk",
      "User Administrator to reset passwords",
      "An agreed way to verify callers"
    ],
    "pilot": "Walk through one past case with the security team and agree the call-back rule.",
    "rollout": [
      "Write the call-back rule into the desk script.",
      "Give the desk read access to Identity Protection and route actions to Security Operators."
    ],
    "rollback": "A dismissal can't be undone, so if new evidence appears later, confirm compromised and reset the password.",
    "monitoring": [
      "Users dismissed without a password change",
      "Repeat high risk on the same account"
    ],
    "risks": [
      {
        "risk": "Social engineering: an attacker calls pretending to be the user.",
        "mitigation": "Always verify out of band before any change."
      },
      {
        "risk": "Dismissing risk leaves a stolen password in use.",
        "mitigation": "Reset the password whenever exposure is possible."
      }
    ]
  },
  "successCriteria": [
    "No high risk account is unblocked without verifying the caller.",
    "Every real compromise is contained the same day."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Remediate risks and unblock users",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/id-protection/howto-identity-protection-remediate-unblock",
      "date": "Checked Dec 2026"
    }
  ],
  "communityNote": "Built from a real service desk playbook that was shared privately. Every name, group and number here is made up.",
  "learnCheck": {
    "status": "match",
    "note": "Learn says a block can't be self-remediated, Security Operator is the least privileged role to dismiss user risk, and dismissing doesn't change the password, so you may still need to contact the user.",
    "title": "Remediate risks and unblock users",
    "url": "https://learn.microsoft.com/entra/id-protection/howto-identity-protection-remediate-unblock"
  }
};

const mediumRisk = {
  "isNew": true,
  "level": "simple",
  "addedOn": "Dec 2026",
  "title": "\"It asks for MFA every single time\": medium risk, and why MFA alone may not clear it",
  "situation": "A Contoso user complains they get an MFA prompt on every sign-in, even mid-session, and their colleague doesn't. The tenant has policies that require MFA for medium sign-in risk and for medium user risk.",
  "objective": "Explain the prompts, help the user clear the risk the right way, and know when to escalate.",
  "simpleSteps": [
    "Check **Risky sign-ins** and **Risky users** for the user. A medium risk with a policy that asks for MFA every time explains the prompts.",
    "If only the **sign-in** is risky, completing MFA clears it. The risk state changes to **Remediated** with the detail \"User passed multifactor authentication\".",
    "If the **user** is risky, MFA alone doesn't clear it. The user needs a secure password change (MFA, then a new password), a self-service password reset, or a policy set to **Require risk remediation**.",
    "If the user can't complete MFA at all (lost phone, no backup), use the lost phone playbook.",
    "If the risk stays after the right fix, escalate to the security team to check the detections."
  ],
  "investigation": [
    {
      "question": "Is it sign-in risk or user risk?",
      "check": "Risky sign-ins versus Risky users for this account.",
      "interpretation": "Sign-in risk clears with MFA. User risk needs a secure password change or risk remediation."
    },
    {
      "question": "Why is the colleague not prompted?",
      "check": "Whether the colleague has any risk, and which groups each is in.",
      "interpretation": "The prompts follow the risk level, not the person, so a colleague with no risk gets the normal experience."
    }
  ],
  "decision": {
    "title": "How each risk clears",
    "headers": [
      "Risk type",
      "What clears it",
      "Desk action"
    ],
    "rows": [
      [
        "Medium sign-in risk",
        "Completing MFA",
        "Reassure the user, no ticket action"
      ],
      [
        "Medium user risk, policy asks for MFA",
        "Secure password change or SSPR",
        "Guide a password change"
      ],
      [
        "User risk with Require risk remediation",
        "The built-in remediation flow",
        "Let the user finish the prompts"
      ]
    ]
  },
  "planning": {
    "scope": "Users with medium sign-in or user risk under MFA-based risk policies.",
    "stakeholders": [
      "Service desk",
      "Security operations"
    ],
    "prerequisites": [
      "Users registered for MFA before they hit a risk policy",
      "Password writeback for synced users so SSPR and password changes work"
    ],
    "pilot": "Test with one user who has known medium user risk and check it clears after a password change.",
    "rollout": [
      "Add the sign-in versus user risk check to the desk script.",
      "Review user risk policies and consider Require risk remediation, which Microsoft recommends for high user risk."
    ],
    "rollback": "No tenant change is needed for the desk steps.",
    "monitoring": [
      "Users left at medium user risk for more than a week"
    ],
    "risks": [
      {
        "risk": "Users stay at medium user risk for weeks because MFA never clears it.",
        "mitigation": "Pair MFA with a password change, or use Require risk remediation."
      }
    ]
  },
  "successCriteria": [
    "Medium sign-in risk tickets close with no desk action.",
    "No account sits at medium user risk without a password change planned."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Remediate risks and unblock users",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/id-protection/howto-identity-protection-remediate-unblock",
      "date": "Checked Dec 2026"
    },
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Configure and enable risk policies",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/id-protection/howto-identity-protection-configure-risk-policies",
      "date": "Checked Dec 2026"
    }
  ],
  "communityNote": "Built from a real service desk playbook that was shared privately. Every name, group and number here is made up.",
  "learnCheck": {
    "status": "caution",
    "note": "A common belief, also in the playbook this came from, is that passing MFA clears medium user risk. Learn says MFA clears sign-in risk, but user risk needs a secure password change, SSPR, or Require risk remediation. This scenario follows Learn.",
    "title": "Remediate risks and unblock users",
    "url": "https://learn.microsoft.com/entra/id-protection/howto-identity-protection-remediate-unblock"
  }
};

const travel = {
  "isNew": true,
  "level": "intermediate",
  "addedOn": "Dec 2026",
  "title": "Blocked while travelling: a country block and a time-limited travel exception",
  "situation": "Contoso blocks sign-ins from countries outside its approved list. An engineer at a client site overseas is blocked on day one of a two-week trip, and asks the desk to \"just turn it off\".",
  "objective": "Confirm the block is the country policy, let the traveller work for a set time, and make sure the exception ends by itself.",
  "simpleSteps": [
    "Ask which country the user is in and check the sign-in log location. IP-based location is a best guess, and VPNs or cloud proxies show the proxy's country, not the user's.",
    "Confirm the policy that shows **Failure** is the country block, and check whether that policy is **On** or only in report-only mode.",
    "Check the trip is genuine business travel with the manager.",
    "Add the user to the travel exception group that the country policy excludes, with an end date. Use your normal approval path rather than adding people ad hoc.",
    "Remove the user when the trip ends, or use an access review so people drop out of the group if they don't confirm they still need it.",
    "Tell the user a VPN won't help unless your policy has a separate rule for it. A country block is simply allow or block."
  ],
  "investigation": [
    {
      "question": "Is the user really where the log says?",
      "check": "The location, IP address and any VPN in the sign-in log.",
      "interpretation": "A different country with no travel planned, or an anonymous IP, is a security concern, not a travel ticket."
    },
    {
      "question": "Is the country policy actually enforcing?",
      "check": "The policy state and its result in the log.",
      "interpretation": "If it's report-only, it isn't the cause. Look for another policy that shows Failure."
    }
  ],
  "decision": {
    "title": "Handling the request",
    "headers": [
      "Situation",
      "Action",
      "Ends when"
    ],
    "rows": [
      [
        "Verified business trip",
        "Add to the travel exception group",
        "Trip end date or access review"
      ],
      [
        "No known trip, odd location",
        "Treat as possible compromise",
        "After investigation"
      ],
      [
        "Country should always be allowed",
        "Ask the policy owner to update the named location",
        "Permanent change"
      ]
    ]
  },
  "planning": {
    "scope": "The country block policy and its travel exception group.",
    "stakeholders": [
      "Service desk",
      "Identity team",
      "Travelling staff and their managers"
    ],
    "prerequisites": [
      "A countries named location for the approved list",
      "A cloud security group excluded from the policy",
      "Emergency access accounts excluded from the policy"
    ],
    "pilot": "Test the exception group with one traveller in report-only mode first.",
    "rollout": [
      "Publish how to request a travel exception before people travel.",
      "Set up a recurring access review on the exception group."
    ],
    "rollback": "Remove the user from the exception group, or set the policy back to report-only if it blocks far more than expected.",
    "monitoring": [
      "Size of the exception group over time",
      "Sign-ins from countries not on the list"
    ],
    "risks": [
      {
        "risk": "The exception group becomes a permanent bypass.",
        "mitigation": "End dates plus a recurring access review."
      },
      {
        "risk": "Turning the whole policy off for one traveller.",
        "mitigation": "Only ever use the exception group."
      }
    ]
  },
  "successCriteria": [
    "Travellers can work within an hour of a verified request.",
    "No one stays in the exception group after their trip."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Block access by location",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/conditional-access/policy-block-by-location",
      "date": "Checked Dec 2026"
    },
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Use access reviews to manage users excluded from Conditional Access policies",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/id-governance/conditional-access-exclusion",
      "date": "Checked Dec 2026"
    }
  ],
  "communityNote": "Built from a real service desk playbook that was shared privately. Every name, group and number here is made up.",
  "learnCheck": {
    "status": "match",
    "note": "Learn shows the country block built from a countries named location, recommends excluding emergency access accounts and testing in report-only, and suggests a cloud group for travellers that is checked with access reviews. It also notes that a VPN or cloud proxy changes the IP address seen.",
    "title": "Block access by location",
    "url": "https://learn.microsoft.com/entra/identity/conditional-access/policy-block-by-location"
  }
};

const newStarter = {
  "isNew": true,
  "level": "simple",
  "addedOn": "Dec 2026",
  "title": "New starter can't register MFA: onboard them with a Temporary Access Pass",
  "situation": "A new hire at Contoso signs in on day one and can't register any security info. A policy protects security info registration, and they have no method yet to satisfy it.",
  "objective": "Get the new starter signed in safely and registered for a strong method on day one, without giving them a temporary password.",
  "simpleSteps": [
    "Confirm it's a new account with no methods registered: **Users > the user > Authentication methods**.",
    "Check the **Temporary Access Pass** method is turned on for this user in **Authentication methods > Policies**.",
    "As at least an **Authentication Administrator**, open the user, select **Authentication methods > Add authentication method > Temporary Access Pass**, and set a start time and duration.",
    "Note the pass straight away, because you can't see it again, and give it to the user in a verified way.",
    "The user signs in with the pass and registers Microsoft Authenticator, a passkey or Windows Hello.",
    "Check the user is in the right group for the MFA experience you expect (for example the strong methods group), and not in a group for older methods by mistake."
  ],
  "investigation": [
    {
      "question": "Why is there no option to register anything?",
      "check": "Whether a policy protects security info registration, and whether the user has any method yet.",
      "interpretation": "A brand new user with nothing registered can't pass that policy, which is exactly what a TAP is for."
    }
  ],
  "decision": {
    "title": "TAP settings that matter",
    "headers": [
      "Setting",
      "Default",
      "Allowed"
    ],
    "rows": [
      [
        "Minimum lifetime",
        "1 hour",
        "10 minutes to 30 days"
      ],
      [
        "Maximum lifetime",
        "8 hours",
        "10 minutes to 30 days"
      ],
      [
        "One-time use",
        "No",
        "Yes or no"
      ]
    ]
  },
  "planning": {
    "scope": "All new starters.",
    "stakeholders": [
      "Service desk",
      "HR or onboarding team",
      "Identity team"
    ],
    "prerequisites": [
      "TAP turned on in the Authentication methods policy",
      "Authentication Administrator to create a pass for members",
      "A way to hand over the pass safely"
    ],
    "pilot": "Onboard the next two new starters with a TAP and time how long it takes.",
    "rollout": [
      "Add TAP issue to the onboarding checklist.",
      "For hires in other time zones, consider a 24-hour maximum lifetime so the pass is still valid."
    ],
    "rollback": "Delete the pass from the user's authentication methods if it was sent to the wrong person.",
    "monitoring": [
      "New starters still without a method after day one"
    ],
    "risks": [
      {
        "risk": "The pass is shared over email or chat.",
        "mitigation": "Hand it over in person or by a verified call."
      }
    ]
  },
  "successCriteria": [
    "Every new starter has a strong method registered on day one.",
    "No temporary passwords are issued for onboarding."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Configure Temporary Access Pass to register passwordless authentication methods",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/authentication/howto-authentication-temporary-access-pass",
      "date": "Checked Dec 2026"
    }
  ],
  "communityNote": "Built from a real service desk playbook that was shared privately. Every name, group and number here is made up.",
  "learnCheck": {
    "status": "match",
    "note": "Learn gives these default and allowed lifetimes, says the pass is shown only once, and that Authentication Administrators can create a pass for members (Privileged Authentication Administrators also for admins).",
    "title": "Configure Temporary Access Pass to register passwordless authentication methods",
    "url": "https://learn.microsoft.com/entra/identity/authentication/howto-authentication-temporary-access-pass"
  }
};

const pushVsCode = {
  "isNew": true,
  "level": "simple",
  "addedOn": "Dec 2026",
  "title": "\"My colleague gets a push, I get asked for a code\": it's group membership",
  "situation": "Contoso is moving staff from text messages and codes to stronger sign-in methods. It has two MFA policies: one for a strong methods group, and one for a group still allowed SMS and app codes. Users notice they get different prompts.",
  "objective": "Explain the difference, move the user to the strong methods group safely, and avoid locking anyone out.",
  "simpleSteps": [
    "Open the user's **Groups** tab and see which MFA group they're in. The group decides which policy, and so which methods, apply.",
    "Open that policy and check **Grant > Require authentication strength** to see which methods it accepts.",
    "Before moving the user to the strong methods group, check under **Authentication methods** that they already have a strong method registered, such as Authenticator or a passkey.",
    "Make sure they end up in one group only, not both, so the two policies don't fight.",
    "Ask them to sign out and back in, and check the next sign-in shows the strong methods policy as **Success**."
  ],
  "investigation": [
    {
      "question": "Which methods does each policy allow?",
      "check": "The authentication strength on each policy.",
      "interpretation": "The built-in MFA strength accepts password plus a text, call, push or code. Passwordless MFA strength accepts Authenticator phone sign-in, Windows Hello, passkeys and certificates."
    }
  ],
  "decision": {
    "title": "Before you move someone",
    "headers": [
      "User has",
      "Move to strong group?",
      "Why"
    ],
    "rows": [
      [
        "Authenticator or a passkey registered",
        "Yes",
        "They can satisfy the stronger policy"
      ],
      [
        "Only SMS or a code",
        "Not yet",
        "They would be locked out"
      ],
      [
        "In both groups",
        "Remove one",
        "Overlapping policies cause confusing prompts"
      ]
    ]
  },
  "planning": {
    "scope": "Users on a transitional MFA policy who are ready for stronger methods.",
    "stakeholders": [
      "Service desk",
      "Identity team"
    ],
    "prerequisites": [
      "A list of each MFA group and its policy",
      "Authentication Administrator or delegated group rights"
    ],
    "pilot": "Move five users with strong methods and check their next sign-in.",
    "rollout": [
      "Run a registration campaign for Authenticator or passkeys.",
      "Move users in batches only after they register."
    ],
    "rollback": "Move the user back to the transitional group if they can't sign in.",
    "monitoring": [
      "Users in both groups",
      "Lockouts right after a move"
    ],
    "risks": [
      {
        "risk": "Moving a user before they register a strong method locks them out.",
        "mitigation": "Always check their registered methods first."
      }
    ]
  },
  "successCriteria": [
    "No lockouts caused by group moves.",
    "The transitional group shrinks every month."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Conditional Access authentication strengths",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/authentication/concept-authentication-strengths",
      "date": "Checked Dec 2026"
    }
  ],
  "communityNote": "Built from a real service desk playbook that was shared privately. Every name, group and number here is made up.",
  "learnCheck": {
    "status": "match",
    "note": "Learn lists the three built-in strengths and which methods each accepts, including that password plus a text or push counts only for the MFA strength.",
    "title": "Conditional Access authentication strengths",
    "url": "https://learn.microsoft.com/entra/identity/authentication/concept-authentication-strengths"
  }
};

const lostPhone = {
  "isNew": true,
  "level": "simple",
  "addedOn": "Dec 2026",
  "title": "Lost or new phone, no MFA method left: get the user back in and add a backup",
  "situation": "A Contoso user replaced their phone and lost Authenticator. They have no other method and can't sign in to anything.",
  "objective": "Verify the user, get them signed in for a short time, and leave them with two working methods.",
  "simpleSteps": [
    "Verify the user another way, such as a call back to a number on file or in person.",
    "Open **Users > the user > Authentication methods** and see what is still registered.",
    "If they have nothing usable, issue a **Temporary Access Pass** with a short lifetime, and one-time use if your policy allows it.",
    "If the account is also blocked by risk, deal with the risk first using the high risk playbook.",
    "Once they sign in, help them register a new method straight away, and a second one as a backup.",
    "Remove the old phone's Authenticator entry so it can't be used if someone finds the phone."
  ],
  "investigation": [
    {
      "question": "Is this only a missing method, or also a risk block?",
      "check": "Risky users for the account, and the sign-in log result.",
      "interpretation": "A pure missing method needs a TAP. A risk block needs the risk handled first."
    }
  ],
  "decision": {
    "title": "Choosing the fix",
    "headers": [
      "Situation",
      "Fix",
      "Then"
    ],
    "rows": [
      [
        "No usable method, verified user",
        "Short TAP",
        "Register two methods"
      ],
      [
        "Still has a backup method",
        "Sign in with the backup",
        "Re-register Authenticator"
      ],
      [
        "Blocked by high risk",
        "Risk playbook first",
        "Then TAP if needed"
      ]
    ]
  },
  "planning": {
    "scope": "Users who have lost every MFA method.",
    "stakeholders": [
      "Service desk"
    ],
    "prerequisites": [
      "TAP turned on for users",
      "Authentication Administrator role",
      "An agreed way to verify callers"
    ],
    "pilot": "Use the steps on the next lost phone ticket and check two methods are left afterwards.",
    "rollout": [
      "Add \"register a second method\" to the closing steps of every MFA ticket."
    ],
    "rollback": "Delete the TAP if it was issued by mistake.",
    "monitoring": [
      "Users with only one registered method"
    ],
    "risks": [
      {
        "risk": "Issuing a pass to someone pretending to be the user.",
        "mitigation": "Never skip out-of-band verification."
      }
    ]
  },
  "successCriteria": [
    "Users are back in the same day.",
    "Every closed ticket leaves the user with at least two methods."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Configure Temporary Access Pass to register passwordless authentication methods",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/authentication/howto-authentication-temporary-access-pass",
      "date": "Checked Dec 2026"
    }
  ],
  "communityNote": "Built from a real service desk playbook that was shared privately. Every name, group and number here is made up.",
  "learnCheck": {
    "status": "match",
    "note": "Learn describes TAP for recovery when users have lost methods, with one-time use and lifetimes set in the policy.",
    "title": "Configure Temporary Access Pass to register passwordless authentication methods",
    "url": "https://learn.microsoft.com/entra/identity/authentication/howto-authentication-temporary-access-pass"
  }
};

const suite = {
  "isNew": true,
  "level": "advanced",
  "addedOn": "Dec 2026",
  "title": "Roll out a numbered Conditional Access policy suite without a flood of tickets",
  "situation": "Contoso is replacing years of one-off policies with a planned suite: baseline policies, admin policies, device policies and risk policies, each with a short code like BASE-01 or RISK-02. Several go from report-only to on the same morning, and the old policies have to be retired safely.",
  "objective": "Switch the new suite on in a controlled way, keep users signed in, prepare the service desk, and retire old policies only when the new ones are proven.",
  "simpleSteps": [
    "Name every policy with a sequence code and what it does, so the desk can say \"open BASE-02\" on a call. Microsoft recommends a naming standard like this.",
    "Build each new policy in **report-only** first. Use the **Insights and reporting** workbook or the sign-in logs to see who would be blocked.",
    "Scope MFA by groups: a strong methods group and a transitional group for users still on SMS or codes. Keep the old catch-all MFA policy on, excluding those groups, until everyone is in a group.",
    "Exclude emergency access accounts from every policy, and make sure every exception group has an owner and an end date.",
    "Pick a go-live time, brief the service desk with the new policy list and a table that maps old names to new ones, and expect more sign-in tickets that day.",
    "Switch policies to **On** in small batches. After each batch, check the sign-in logs for unexpected Failure results.",
    "Only retire an old policy after its replacement has been on and quiet for an agreed time. Keep a list of anything left in report-only and why."
  ],
  "investigation": [
    {
      "question": "Who would each new policy block?",
      "check": "Report-only results in the sign-in logs or the workbook.",
      "interpretation": "Report-only: Failure for a real user means they would be blocked, so fix their setup or scope before going live."
    },
    {
      "question": "Is anyone outside every MFA policy?",
      "check": "Users not in the strong or transitional group, and not covered by the catch-all.",
      "interpretation": "Anyone outside all three has no MFA at all. That is why the catch-all stays until the groups are complete."
    }
  ],
  "decision": {
    "title": "When each policy goes on",
    "headers": [
      "Policy type",
      "Go live when",
      "Watch for"
    ],
    "rows": [
      [
        "Block legacy authentication",
        "Report-only shows only expected old clients",
        "Scripts and old mail apps"
      ],
      [
        "Group-scoped MFA",
        "Users registered the right methods",
        "Lockouts after group moves"
      ],
      [
        "Risk policies",
        "Users registered for MFA first",
        "Users who can't self-remediate"
      ],
      [
        "Country block",
        "Approved list confirmed and travel group ready",
        "Travellers and VPN users"
      ]
    ]
  },
  "planning": {
    "scope": "The whole Conditional Access policy set.",
    "stakeholders": [
      "Identity team",
      "Security team",
      "Service desk",
      "Change advisory board",
      "Business unit leads"
    ],
    "prerequisites": [
      "Conditional Access Administrator",
      "Entra ID P1, and P2 for risk policies",
      "Emergency access accounts tested",
      "A sign-in log workspace for the workbook"
    ],
    "pilot": "Turn each policy on for a pilot group of IT staff before everyone.",
    "rollout": [
      "Publish the suite and the old-to-new name map.",
      "Go live in batches with the desk briefed.",
      "Review ticket volume daily for the first week.",
      "Retire old policies one at a time after a quiet period."
    ],
    "rollback": "Set the affected policy back to report-only. Deleted policies and named locations can be restored within 30 days.",
    "monitoring": [
      "Unexpected Failure results after each batch",
      "Sign-in ticket volume",
      "Size of every exception group"
    ],
    "risks": [
      {
        "risk": "Retiring the old catch-all leaves some users with no MFA.",
        "mitigation": "Keep it on, excluding the new groups, until every user is in one."
      },
      {
        "risk": "Too many changes on one morning.",
        "mitigation": "Small batches with checks in between."
      }
    ]
  },
  "successCriteria": [
    "Every policy went live without an outage.",
    "The desk could map any old policy name to its replacement.",
    "No user was left outside every MFA policy."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Plan a Conditional Access deployment",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/conditional-access/plan-conditional-access",
      "date": "Checked Dec 2026"
    },
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "What is Conditional Access report-only mode?",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/conditional-access/concept-conditional-access-report-only",
      "date": "Checked Dec 2026"
    }
  ],
  "communityNote": "Built from a real service desk playbook that was shared privately. Every name, group and number here is made up.",
  "learnCheck": {
    "status": "match",
    "note": "Learn recommends a naming standard with sequence numbers, report-only mode before turning policies on, excluding emergency access accounts, and says deleted policies and named locations can be restored within the 30-day soft-delete period.",
    "title": "Plan a Conditional Access deployment",
    "url": "https://learn.microsoft.com/entra/identity/conditional-access/plan-conditional-access"
  }
};

export const DESK_LATEST_SCENARIOS = {
  'CAB-00': [triage],
  'CA-09': [whichPolicy, suite],
  'CAB-13': [highRisk],
  'CAB-12': [mediumRisk],
  'CAB-14': [travel],
  'CAB-05': [newStarter],
  'CA-03': [pushVsCode],
  'AUTH-02': [lostPhone],
};
