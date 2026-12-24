// App lifecycle scenarios (Dec 2026): one made-up CRM from request to retirement.
// Plain, step-by-step, checked against Microsoft Learn. Names are made up (Contoso, Fabrikam).

const SRC = {
  "plan": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Plan a single sign-on deployment",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/plan-sso-deployment",
    "date": "Checked Dec 2026"
  },
  "certs": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Tutorial: Manage certificates for federated single sign-on",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/tutorial-manage-certificates-for-federated-single-sign-on",
    "date": "Checked Dec 2026"
  },
  "props": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Properties of an enterprise application",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/application-properties",
    "date": "Checked Dec 2026"
  },
  "restrict": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Restrict a Microsoft Entra app to a set of users",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity-platform/howto-restrict-your-app-to-a-set-of-users",
    "date": "Checked Dec 2026"
  },
  "prov": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "How Application Provisioning works in Microsoft Entra ID",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity/app-provisioning/how-provisioning-works",
    "date": "Checked Dec 2026"
  },
  "creds": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Add and manage application credentials in Microsoft Entra ID",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity-platform/how-to-add-credentials",
    "date": "Checked Dec 2026"
  },
  "appPolicy": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Tutorial: Enforce secret and certificate standards using application management policies",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/tutorial-enforce-secret-standards",
    "date": "Checked Dec 2026"
  },
  "reviews": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Prepare for an access review of users' access to an application",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/id-governance/access-reviews-application-preparation",
    "date": "Checked Dec 2026"
  },
  "delete": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Delete an enterprise application",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/delete-application-portal",
    "date": "Checked Dec 2026"
  },
  "restore": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Restore a soft deleted enterprise application",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/restore-application",
    "date": "Checked Dec 2026"
  },
  "caTrouble": {
    "author": "Microsoft Learn",
    "role": "Official documentation",
    "title": "Troubleshoot sign-in problems with Conditional Access",
    "site": "learn.microsoft.com",
    "url": "https://learn.microsoft.com/entra/identity/conditional-access/troubleshoot-conditional-access",
    "date": "Checked Dec 2026"
  }
};

const lcPlan = {
  "isNew": true,
  "addedOn": "Dec 2026",
  "series": "App lifecycle",
  "communityNote": "Part of the app lifecycle series: one made-up CRM, Fabrikam CRM, followed from the first request to the day it is switched off.",
  "level": "simple",
  "title": "App lifecycle 1 of 9: a team wants a new CRM. Plan how it connects to Entra",
  "situation": "The sales team at Contoso has chosen Fabrikam CRM, a cloud app, and wants it live next month. Nobody has asked how people will sign in, how accounts get created, or who looks after it.",
  "objective": "Answer the questions that decide the whole lifecycle before anything is built: how users sign in, how accounts are created and removed, who owns the app, and how it will one day be retired.",
  "simpleSteps": [
    "Learn the two halves. An **app registration** is the app's definition (its ID, credentials and permissions). An **enterprise application** is that app's copy in your tenant, where you assign users, set up sign-in and apply policies. A SaaS app you buy usually only needs the enterprise application.",
    "Ask the vendor three questions: Do you support single sign-on with **SAML** or **OpenID Connect**? Do you support **SCIM** for creating and removing accounts? Are you in the **Microsoft Entra app gallery**?",
    "Search the gallery under **Entra ID > Enterprise apps > New application**. A gallery app comes with ready settings and a setup guide, so prefer it over a custom one.",
    "Name a business owner (sales manager) and a technical owner (IT). Add a closely watched shared mailbox for certificate warnings, as Microsoft recommends.",
    "Decide who should get access, ideally one group per role, such as CRM users and CRM admins.",
    "Write down what data the app holds. Sensitive data means stronger Conditional Access and regular access reviews later.",
    "Agree how the app will be retired one day, so leavers and the final shutdown are planned from the start."
  ],
  "investigation": [
    {
      "question": "Is it a gallery app?",
      "check": "Search the app gallery by the vendor name.",
      "interpretation": "A gallery listing with SSO and provisioning badges makes the next stages much easier."
    },
    {
      "question": "Does the app need to call Microsoft data, such as calendars or users?",
      "check": "Ask the vendor if the CRM reads anything from Microsoft 365.",
      "interpretation": "If yes, you will also review API permissions (stage 6). If no, sign-in and provisioning are enough."
    }
  ],
  "decision": {
    "title": "The lifecycle at a glance",
    "headers": [
      "Stage",
      "What happens",
      "Scenario"
    ],
    "rows": [
      [
        "Plan",
        "Owners, groups, sign-in method",
        "1"
      ],
      [
        "Single sign-on",
        "SAML set up and tested",
        "2"
      ],
      [
        "Access",
        "Only assigned groups can sign in",
        "3"
      ],
      [
        "Provisioning",
        "Accounts created and removed automatically",
        "4"
      ],
      [
        "Protect",
        "Conditional Access for the app",
        "5"
      ],
      [
        "Integrate",
        "Permissions if the app calls Microsoft APIs",
        "6"
      ],
      [
        "Operate",
        "Certificates, secrets, logs",
        "7"
      ],
      [
        "Review",
        "Regular access reviews",
        "8"
      ],
      [
        "Retire",
        "Switch off and clean up",
        "9"
      ]
    ]
  },
  "planning": {
    "scope": "Any new cloud app that will use Entra for sign-in.",
    "stakeholders": [
      "Business owner",
      "IT app owner",
      "Identity team",
      "Security team",
      "Vendor"
    ],
    "prerequisites": [
      "Vendor answers on SAML or OIDC, and SCIM",
      "A named owner and a shared mailbox",
      "Groups for each role"
    ],
    "pilot": "Run this checklist for the next app request and see what questions come up.",
    "rollout": [
      "Make the checklist part of your app request form."
    ],
    "rollback": "Nothing has been built yet, so there is nothing to undo.",
    "monitoring": [
      "Apps added without a named owner"
    ],
    "risks": [
      {
        "risk": "The app goes live with local passwords and no owner.",
        "mitigation": "No go-live until the checklist is complete."
      }
    ]
  },
  "successCriteria": [
    "Every new app has an owner, a sign-in method and a retirement plan before go-live."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Plan a single sign-on deployment",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/plan-sso-deployment",
      "date": "Checked Dec 2026"
    }
  ],
  "learnCheck": {
    "status": "match",
    "note": "Learn recommends gallery apps, naming an owner and an on-call owner, and a closely monitored distribution list for certificate notices.",
    "title": "Plan a single sign-on deployment",
    "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/plan-sso-deployment"
  }
};

const lcSso = {
  "isNew": true,
  "addedOn": "Dec 2026",
  "series": "App lifecycle",
  "communityNote": "Part of the app lifecycle series: one made-up CRM, Fabrikam CRM, followed from the first request to the day it is switched off.",
  "level": "intermediate",
  "title": "App lifecycle 2 of 9: set up SAML single sign-on for the CRM and test it with one person",
  "situation": "Fabrikam CRM is in the gallery and supports SAML. Contoso wants staff to sign in with their work account, with no separate CRM password.",
  "objective": "Add the CRM from the gallery, connect SAML on both sides, and prove sign-in works for one test user before anyone else.",
  "simpleSteps": [
    "As at least a **Cloud Application Administrator**, go to **Entra ID > Enterprise apps > New application**, search the gallery for the CRM and select **Create**.",
    "Open **Single sign-on** and choose **SAML**.",
    "In **Basic SAML Configuration**, enter the **Identifier (Entity ID)** and **Reply URL** exactly as the vendor gives them. A one-letter difference breaks sign-in.",
    "In **SAML Certificates**, download the certificate or the **Federation Metadata XML** in the format the CRM asks for. Entra creates this signing certificate for you, valid for three years.",
    "In the CRM's admin page, upload that file and paste the **Login URL** and **Microsoft Entra Identifier** from Entra.",
    "Add the shared IT mailbox under **Notification email**. Entra sends warnings 60, 30 and 7 days before the certificate expires.",
    "Assign one test user, then select **Test** in Entra and sign in as them. Fix any error before moving on."
  ],
  "investigation": [
    {
      "question": "Sign-in fails with an error about the reply URL",
      "check": "The Reply URL in Basic SAML Configuration against the vendor's value.",
      "interpretation": "The app sent a reply URL that Entra doesn't have. Copy the exact value, including any trailing slash."
    },
    {
      "question": "Sign-in fails saying the user isn't assigned",
      "check": "Users and groups on the enterprise app.",
      "interpretation": "With assignment required, only assigned users get in. Assign the test user (stage 3)."
    }
  ],
  "decision": {
    "title": "What to copy where",
    "headers": [
      "From",
      "To",
      "Value"
    ],
    "rows": [
      [
        "Vendor",
        "Entra",
        "Identifier and Reply URL"
      ],
      [
        "Entra",
        "Vendor",
        "Login URL, Entra Identifier, certificate or metadata"
      ],
      [
        "You",
        "Entra",
        "Notification email for certificate warnings"
      ]
    ]
  },
  "planning": {
    "scope": "The CRM enterprise app and its SAML settings.",
    "stakeholders": [
      "IT app owner",
      "Vendor admin"
    ],
    "prerequisites": [
      "Cloud Application Administrator",
      "Admin access in the CRM",
      "A test user"
    ],
    "pilot": "One test user, then the sales team leads.",
    "rollout": [
      "Test with one user.",
      "Add a pilot group.",
      "Add everyone once the pilot is happy."
    ],
    "rollback": "Turn SSO off in the CRM so it falls back to its own sign-in while you fix the settings.",
    "monitoring": [
      "Sign-in logs filtered on the CRM app"
    ],
    "risks": [
      {
        "risk": "Certificate expires and nobody notices.",
        "mitigation": "Shared mailbox on the notification list."
      }
    ]
  },
  "successCriteria": [
    "The test user signs in through Entra with no CRM password.",
    "The certificate expiry date is in the team calendar."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Tutorial: Manage certificates for federated single sign-on",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/tutorial-manage-certificates-for-federated-single-sign-on",
      "date": "Checked Dec 2026"
    }
  ],
  "learnCheck": {
    "status": "match",
    "note": "Learn says a gallery SAML app gets a self-signed certificate valid for three years, and notices are sent 60, 30 and 7 days before it expires, to up to five addresses.",
    "title": "Tutorial: Manage certificates for federated single sign-on",
    "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/tutorial-manage-certificates-for-federated-single-sign-on"
  }
};

const lcAccess = {
  "isNew": true,
  "addedOn": "Dec 2026",
  "series": "App lifecycle",
  "communityNote": "Part of the app lifecycle series: one made-up CRM, Fabrikam CRM, followed from the first request to the day it is switched off.",
  "level": "simple",
  "title": "App lifecycle 3 of 9: make sure only the right groups can sign in to the CRM",
  "situation": "Single sign-on works, but by default anyone in Contoso could sign in to Fabrikam CRM. Only sales staff should.",
  "objective": "Turn on assignment, give access through groups, and show the app in My Apps for the right people only.",
  "simpleSteps": [
    "Open the enterprise app, go to **Properties**, set **Assignment required?** to **Yes** and select **Save**.",
    "Go to **Users and groups > Add user/group**, pick the CRM users group, choose the right **role** if the app has roles, and select **Assign**.",
    "Set **Visible to users?** to **Yes** so assigned people see the CRM in My Apps. Only assigned users ever see it there.",
    "Because assignment is required, users can't consent to the app themselves. If the app asks for permissions, grant admin consent once for everyone.",
    "Test with someone who is not in the group. They should be refused.",
    "Note that Global Administrators can sign in even when they aren't assigned, so don't test with one."
  ],
  "investigation": [
    {
      "question": "A user who isn't in the group still gets in",
      "check": "Whether they are a Global Administrator, and whether Assignment required is really Yes.",
      "interpretation": "Global Administrators skip the assignment check. Use a normal test account."
    }
  ],
  "decision": {
    "title": "The three settings that matter",
    "headers": [
      "Setting",
      "Yes means",
      "No means"
    ],
    "rows": [
      [
        "Assignment required",
        "Only assigned users and apps get tokens",
        "Everyone in the tenant, and guests, can sign in"
      ],
      [
        "Visible to users",
        "Assigned users see it in My Apps",
        "Hidden from My Apps"
      ],
      [
        "Enabled for users to sign in",
        "Sign-in allowed",
        "Nobody, and no app, gets a token"
      ]
    ]
  },
  "planning": {
    "scope": "CRM enterprise app properties and assignments.",
    "stakeholders": [
      "IT app owner",
      "Sales manager"
    ],
    "prerequisites": [
      "Cloud Application Administrator or app owner",
      "Groups for each CRM role"
    ],
    "pilot": "Assign the pilot group first.",
    "rollout": [
      "Assign the main group after the pilot."
    ],
    "rollback": "Set Assignment required back to No if a critical user is locked out, then fix the group.",
    "monitoring": [
      "Sign-in failures for unassigned users"
    ],
    "risks": [
      {
        "risk": "Assignment left at No, so the whole tenant and guests can sign in.",
        "mitigation": "Make Assignment required = Yes part of go-live."
      }
    ]
  },
  "successCriteria": [
    "Only members of the CRM groups can sign in.",
    "The app shows in My Apps for them only."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Properties of an enterprise application",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/application-properties",
      "date": "Checked Dec 2026"
    },
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Restrict a Microsoft Entra app to a set of users",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity-platform/howto-restrict-your-app-to-a-set-of-users",
      "date": "Checked Dec 2026"
    }
  ],
  "learnCheck": {
    "status": "match",
    "note": "Learn says Assignment required = Yes limits tokens to assigned users and apps, user consent is then not allowed, only assigned users see the app in My Apps, and Global Administrators skip the assignment check.",
    "title": "Properties of an enterprise application",
    "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/application-properties"
  }
};

const lcProv = {
  "isNew": true,
  "addedOn": "Dec 2026",
  "series": "App lifecycle",
  "communityNote": "Part of the app lifecycle series: one made-up CRM, Fabrikam CRM, followed from the first request to the day it is switched off.",
  "level": "intermediate",
  "title": "App lifecycle 4 of 9: create and remove CRM accounts automatically with SCIM",
  "situation": "Today a CRM admin creates accounts by hand, and leavers keep their CRM account for months. Fabrikam CRM supports SCIM provisioning.",
  "objective": "Have Entra create, update and disable CRM accounts automatically for the assigned groups, and prove it with one user first.",
  "simpleSteps": [
    "In the CRM, create the SCIM token or connection details the vendor's guide describes.",
    "In the enterprise app, open **Provisioning**, set mode to **Automatic**, enter the **Tenant URL** and **Secret token**, and select **Test Connection**.",
    "Review **Mappings**. Check the matching attribute (often userName to userPrincipalName) and remove attributes the CRM doesn't need.",
    "Set **Scope** to **Sync only assigned users and groups**, which is quicker and safer than syncing everyone.",
    "Use **Provision on demand** for one test user and read the result step by step.",
    "Turn provisioning **On**. After the first cycle, changes sync roughly every 40 minutes.",
    "Remove the test user from the group and check the CRM account is disabled on a later cycle."
  ],
  "investigation": [
    {
      "question": "Provisioning shows Quarantine",
      "check": "The Current status section and the provisioning logs.",
      "interpretation": "Most calls are failing, often because the token expired. Fix it, then restart provisioning. If it stays in quarantine for over four weeks, the job is turned off."
    },
    {
      "question": "One user fails but others work",
      "check": "The provisioning log entry for that user.",
      "interpretation": "Usually a missing required attribute or a duplicate value in the CRM. Fix the data or the mapping."
    }
  ],
  "decision": {
    "title": "What Entra does in the CRM",
    "headers": [
      "In Entra",
      "In the CRM"
    ],
    "rows": [
      [
        "User assigned or in scope",
        "Account created or matched"
      ],
      [
        "Details change",
        "Account updated"
      ],
      [
        "User unassigned, disabled or soft-deleted",
        "Account disabled"
      ],
      [
        "User hard-deleted (30 days after soft delete)",
        "Account deleted"
      ]
    ]
  },
  "planning": {
    "scope": "Provisioning from Entra to the CRM.",
    "stakeholders": [
      "IT app owner",
      "CRM admin",
      "HR (joiners and leavers)"
    ],
    "prerequisites": [
      "SCIM token from the vendor",
      "Application Administrator or Cloud Application Administrator",
      "Clean source attributes"
    ],
    "pilot": "Provision on demand for one user, then a small group.",
    "rollout": [
      "Start provisioning for the pilot group.",
      "Add the full group.",
      "Retire the manual account process."
    ],
    "rollback": "Turn provisioning Off. Existing CRM accounts stay as they are.",
    "monitoring": [
      "Provisioning logs",
      "Quarantine emails to the shared mailbox"
    ],
    "risks": [
      {
        "risk": "Wrong matching attribute creates duplicate accounts.",
        "mitigation": "Test with Provision on demand first."
      },
      {
        "risk": "SCIM token expires silently.",
        "mitigation": "Add notification email and track the token expiry date."
      }
    ]
  },
  "successCriteria": [
    "New sales starters get a CRM account without a ticket.",
    "Leavers' CRM accounts are disabled within an hour of removal."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "How Application Provisioning works in Microsoft Entra ID",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/app-provisioning/how-provisioning-works",
      "date": "Checked Dec 2026"
    }
  ],
  "learnCheck": {
    "status": "match",
    "note": "Learn says incremental cycles run about every 40 minutes, unassigned or disabled users are disabled in the target, hard-deleted users are deleted, and a job in quarantine for over four weeks is disabled.",
    "title": "How Application Provisioning works in Microsoft Entra ID",
    "url": "https://learn.microsoft.com/entra/identity/app-provisioning/how-provisioning-works"
  }
};

const lcCa = {
  "isNew": true,
  "addedOn": "Dec 2026",
  "series": "App lifecycle",
  "communityNote": "Part of the app lifecycle series: one made-up CRM, Fabrikam CRM, followed from the first request to the day it is switched off.",
  "level": "simple",
  "title": "App lifecycle 5 of 9: protect the CRM with its own Conditional Access policy",
  "situation": "Fabrikam CRM holds customer contracts and prices. Contoso wants CRM sign-ins to need MFA, and to come from a company device.",
  "objective": "Add a Conditional Access policy for the CRM only, test it safely, then switch it on.",
  "simpleSteps": [
    "Go to **Entra ID > Conditional Access > Policies > New policy** and name it, for example \"APP-CRM: MFA and compliant device\".",
    "Under **Users**, include the CRM groups and exclude your emergency access accounts.",
    "Under **Target resources**, select **Select resources** and pick the CRM enterprise app.",
    "Under **Grant**, choose **Require multifactor authentication** and **Require device to be marked as compliant**, and decide whether all or one of them is needed.",
    "Set the policy to **Report-only** and save.",
    "Use **What If** with a test user and the CRM app to see which policies would apply.",
    "After a week, check the sign-in logs for report-only results, then switch the policy **On**."
  ],
  "investigation": [
    {
      "question": "A user is blocked from the CRM after go-live",
      "check": "The failed sign-in's Conditional Access tab.",
      "interpretation": "The policy marked Failure tells you what was missing, such as a non-compliant device (error 53000)."
    }
  ],
  "decision": {
    "title": "Choosing the grant",
    "headers": [
      "Choice",
      "Effect"
    ],
    "rows": [
      [
        "Require all selected controls",
        "MFA and a compliant device"
      ],
      [
        "Require one of the selected controls",
        "Either one is enough"
      ]
    ]
  },
  "planning": {
    "scope": "One Conditional Access policy targeting the CRM app.",
    "stakeholders": [
      "Identity team",
      "Sales manager",
      "Service desk"
    ],
    "prerequisites": [
      "Entra ID P1",
      "Conditional Access Administrator",
      "Devices managed by Intune for the compliant device check"
    ],
    "pilot": "Report-only for a week.",
    "rollout": [
      "Brief sales and the service desk.",
      "Switch the policy On."
    ],
    "rollback": "Set the policy back to Report-only.",
    "monitoring": [
      "Failure results for the CRM in sign-in logs"
    ],
    "risks": [
      {
        "risk": "Sales on personal phones are locked out.",
        "mitigation": "Check report-only results before going On."
      }
    ]
  },
  "successCriteria": [
    "Every CRM sign-in meets MFA and the device rule.",
    "No surprise lockouts at go-live."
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
  "learnCheck": {
    "status": "match",
    "note": "Learn says to find blocked sign-ins in the sign-in logs and read the Conditional Access tab, and lists 53000 for a non-compliant device.",
    "title": "Troubleshoot sign-in problems with Conditional Access",
    "url": "https://learn.microsoft.com/entra/identity/conditional-access/troubleshoot-conditional-access"
  }
};

const lcIntegrate = {
  "isNew": true,
  "addedOn": "Dec 2026",
  "series": "App lifecycle",
  "communityNote": "Part of the app lifecycle series: one made-up CRM, Fabrikam CRM, followed from the first request to the day it is switched off.",
  "level": "intermediate",
  "title": "App lifecycle 6 of 9: the CRM wants to read calendars. Review permissions and credentials",
  "situation": "Fabrikam CRM now wants to show staff meetings next to customer records. The vendor asks Contoso to register an app with access to read every user's calendar.",
  "objective": "Grant only what the feature needs, understand who consents, and give the integration a safe credential with an expiry plan.",
  "simpleSteps": [
    "Ask the vendor whether the feature acts **for the signed-in user** (delegated permission) or **on its own for everyone** (application permission). Application permissions like reading every calendar are far more powerful.",
    "Prefer the smallest permission that works, such as reading calendars only, not full mailbox access.",
    "If Contoso registers the app itself, go to **App registrations > New registration**, then **API permissions** to add the permission, and have an admin select **Grant admin consent**.",
    "For credentials, prefer a **certificate** or a **federated credential** over a client secret. If a secret is unavoidable, it can last 24 months at most, and Microsoft recommends less than 12.",
    "Record the credential expiry date with the app owners, and consider an app management policy that blocks new secrets for new apps.",
    "If application access to mail or calendars should cover only some mailboxes, scope it in Exchange (see APP-02)."
  ],
  "investigation": [
    {
      "question": "Is this permission delegated or application?",
      "check": "The Type column in API permissions.",
      "interpretation": "Application permissions work without a user and cover the whole tenant unless you scope them, so they need closer review."
    }
  ],
  "decision": {
    "title": "Choosing a credential",
    "headers": [
      "Credential",
      "When to use"
    ],
    "rows": [
      [
        "Federated credential",
        "The app runs somewhere that can prove its identity, so no secret is needed"
      ],
      [
        "Certificate",
        "Production apps, rotated regularly"
      ],
      [
        "Client secret",
        "Only if nothing else works, under 12 months"
      ]
    ]
  },
  "planning": {
    "scope": "The CRM's app registration and its Microsoft Graph permissions.",
    "stakeholders": [
      "IT app owner",
      "Security team",
      "Vendor"
    ],
    "prerequisites": [
      "Application Administrator or Cloud Application Administrator",
      "A role that can grant admin consent for the permission"
    ],
    "pilot": "Grant to a test tenant or a test mailbox scope first.",
    "rollout": [
      "Grant consent.",
      "Record the credential and its expiry."
    ],
    "rollback": "Remove the permission or revoke the consent grant.",
    "monitoring": [
      "Credentials expiring in the next 60 days",
      "Service principal sign-in logs"
    ],
    "risks": [
      {
        "risk": "A tenant-wide permission for a small feature.",
        "mitigation": "Least privilege and scoping."
      },
      {
        "risk": "Long-lived secret leaks.",
        "mitigation": "Certificate or federated credential."
      }
    ]
  },
  "successCriteria": [
    "The CRM has only the permission it needs.",
    "Its credential and expiry date are on record."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Add and manage application credentials in Microsoft Entra ID",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity-platform/how-to-add-credentials",
      "date": "Checked Dec 2026"
    },
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Tutorial: Enforce secret and certificate standards using application management policies",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/tutorial-enforce-secret-standards",
      "date": "Checked Dec 2026"
    }
  ],
  "learnCheck": {
    "status": "match",
    "note": "Learn recommends certificates or federated credentials for production, limits secrets to 24 months and recommends under 12, and describes app management policies that can block new secrets.",
    "title": "Add and manage application credentials in Microsoft Entra ID",
    "url": "https://learn.microsoft.com/entra/identity-platform/how-to-add-credentials"
  }
};

const lcOperate = {
  "isNew": true,
  "addedOn": "Dec 2026",
  "series": "App lifecycle",
  "communityNote": "Part of the app lifecycle series: one made-up CRM, Fabrikam CRM, followed from the first request to the day it is switched off.",
  "level": "simple",
  "title": "App lifecycle 7 of 9: keep the CRM healthy. Certificates, owners and logs",
  "situation": "Fabrikam CRM has run smoothly for two years. A warning email says its SAML signing certificate expires in 60 days.",
  "objective": "Roll the certificate over without an outage, and keep a simple monthly health check for the app.",
  "simpleSteps": [
    "Open **Single sign-on > SAML Certificates > Edit** and select **New Certificate**. It defaults to three years. **Save** it. It stays Inactive.",
    "Download the new certificate in the format the CRM needs and upload it to the CRM, during an agreed change window if the CRM can only hold one certificate.",
    "Back in Entra, select the new certificate's **...** and choose **Make certificate active**.",
    "Test sign-in with a normal user straight away.",
    "Each month, check: owners are still at Contoso, the notification email still works, no provisioning quarantine, and no unusual failures in sign-in logs."
  ],
  "investigation": [
    {
      "question": "Sign-in broke right after the rollover",
      "check": "Which certificate the CRM holds against the one active in Entra.",
      "interpretation": "They don't match. Upload the new one to the CRM, or make the old one active again while you fix it."
    }
  ],
  "decision": {
    "title": "Monthly health check",
    "headers": [
      "Check",
      "Where"
    ],
    "rows": [
      [
        "Certificate and secret expiry",
        "SAML Certificates, Certificates & secrets"
      ],
      [
        "Owners",
        "Owners on the enterprise app"
      ],
      [
        "Provisioning",
        "Provisioning status and logs"
      ],
      [
        "Sign-ins",
        "Sign-in logs filtered on the CRM"
      ]
    ]
  },
  "planning": {
    "scope": "Ongoing care of the CRM integration.",
    "stakeholders": [
      "IT app owner",
      "CRM admin"
    ],
    "prerequisites": [
      "Cloud Application Administrator",
      "A change window agreed with the vendor if needed"
    ],
    "pilot": "Practise the rollover in a test copy of the app if you have one.",
    "rollout": [
      "Schedule the rollover well before expiry."
    ],
    "rollback": "Make the previous certificate active again while it is still valid.",
    "monitoring": [
      "Expiry emails",
      "Monthly checklist"
    ],
    "risks": [
      {
        "risk": "Rollover done on expiry day with no time to fix problems.",
        "mitigation": "Act on the 60-day warning."
      }
    ]
  },
  "successCriteria": [
    "No outage from an expired certificate.",
    "The monthly check is done and recorded."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Tutorial: Manage certificates for federated single sign-on",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/tutorial-manage-certificates-for-federated-single-sign-on",
      "date": "Checked Dec 2026"
    }
  ],
  "learnCheck": {
    "status": "match",
    "note": "Learn describes creating a new certificate (default three years), uploading it to the app, then making it active, and warns the app must hold the matching certificate.",
    "title": "Tutorial: Manage certificates for federated single sign-on",
    "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/tutorial-manage-certificates-for-federated-single-sign-on"
  }
};

const lcReview = {
  "isNew": true,
  "addedOn": "Dec 2026",
  "series": "App lifecycle",
  "communityNote": "Part of the app lifecycle series: one made-up CRM, Fabrikam CRM, followed from the first request to the day it is switched off.",
  "level": "intermediate",
  "title": "App lifecycle 8 of 9: review every quarter who still needs the CRM",
  "situation": "People change teams, but nobody removes them from the CRM groups. Auditors ask Contoso to prove that only current sales staff can see customer data.",
  "objective": "Set up a recurring access review of the CRM so access that is no longer needed is removed automatically.",
  "simpleSteps": [
    "Check the licence: access reviews of an app need Microsoft Entra ID P2 or ID Governance (or EMS E5).",
    "Make sure **Assignment required?** is **Yes**. If it's No, everyone can sign in and there is nothing meaningful to review.",
    "Decide what to review: the app's assignments, or the groups assigned to it. If access comes through groups, review the group memberships, because removing someone from the app review won't remove them from the group.",
    "Go to **ID Governance > Access reviews > New access review**, choose the CRM (or its group), set it to repeat every quarter, and pick reviewers such as the sales manager.",
    "Turn on **inactive user** recommendations, so people who haven't used the app in 30 days are suggested for removal.",
    "Set **auto apply results** so denied access is removed when the review ends."
  ],
  "investigation": [
    {
      "question": "The review finished but people still have access",
      "check": "Whether they got access through a group assigned to the app.",
      "interpretation": "An app review doesn't remove group members. Review the group instead."
    }
  ],
  "decision": {
    "title": "What to review",
    "headers": [
      "Access comes from",
      "Review this"
    ],
    "rows": [
      [
        "Direct user assignments",
        "The application"
      ],
      [
        "Groups assigned to the app",
        "The groups"
      ],
      [
        "Access packages",
        "The access package assignments"
      ]
    ]
  },
  "planning": {
    "scope": "Recurring reviews of CRM access.",
    "stakeholders": [
      "Sales manager",
      "IT app owner",
      "Auditors"
    ],
    "prerequisites": [
      "Entra ID P2 or ID Governance",
      "Identity Governance Administrator or User Administrator",
      "Reviewers with mailboxes"
    ],
    "pilot": "Run one review by hand first.",
    "rollout": [
      "Make it quarterly with auto apply."
    ],
    "rollback": "Re-add anyone removed by mistake.",
    "monitoring": [
      "Review completion rate",
      "Users removed each quarter"
    ],
    "risks": [
      {
        "risk": "Reviewers approve everyone without looking.",
        "mitigation": "Turn on recommendations and keep review lists small."
      }
    ]
  },
  "successCriteria": [
    "Every quarter a named person confirms who keeps CRM access.",
    "Leavers and movers lose access within one review cycle."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Prepare for an access review of users' access to an application",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/id-governance/access-reviews-application-preparation",
      "date": "Checked Dec 2026"
    }
  ],
  "learnCheck": {
    "status": "match",
    "note": "Learn lists Entra ID P2 or ID Governance (or EMS E5) for app access reviews, and says to review group memberships when access comes from groups, because group members denied in an app review aren't removed from the group.",
    "title": "Prepare for an access review of users' access to an application",
    "url": "https://learn.microsoft.com/entra/id-governance/access-reviews-application-preparation"
  }
};

const lcRetire = {
  "isNew": true,
  "addedOn": "Dec 2026",
  "series": "App lifecycle",
  "communityNote": "Part of the app lifecycle series: one made-up CRM, Fabrikam CRM, followed from the first request to the day it is switched off.",
  "level": "advanced",
  "title": "App lifecycle 9 of 9: retire the CRM safely when the contract ends",
  "situation": "Contoso is moving to a different CRM. The Fabrikam CRM contract ends in a month, and the app is still connected to Entra with users, provisioning, a policy and an app registration.",
  "objective": "Switch the app off in a reversible order, keep what auditors need, and leave nothing behind in Entra.",
  "simpleSteps": [
    "Confirm the end date with the business owner, and export any data or logs you must keep before access stops.",
    "First, **deactivate** the app instead of deleting it: set **Enabled for users to sign in?** to **No**. No user or app gets a token, but every setting is kept.",
    "Turn **provisioning** Off, so Entra stops changing CRM accounts.",
    "Remove the CRM from any **Conditional Access** policy that targets it, and delete a policy made only for it.",
    "Revoke admin consent grants and remove its credentials (secrets and certificates) from the app registration.",
    "After a quiet period, **delete** the enterprise application. It stays in the recycle bin for 30 days and can be restored with PowerShell or Graph.",
    "Delete the **app registration** too if Contoso created one. Note that restoring later won't bring back Conditional Access policies.",
    "Update your app inventory and remove the CRM groups once they are no longer used."
  ],
  "investigation": [
    {
      "question": "Is anyone still using the app?",
      "check": "Sign-in logs for the CRM over the last 30 days.",
      "interpretation": "Recent sign-ins mean someone hasn't moved yet. Talk to them before switching off."
    },
    {
      "question": "Do other systems depend on this app registration?",
      "check": "Service principal sign-ins and any automation using its credentials.",
      "interpretation": "If something still signs in as the app, deleting it will break that system."
    }
  ],
  "decision": {
    "title": "Switch off in this order",
    "headers": [
      "Step",
      "Reversible?"
    ],
    "rows": [
      [
        "Disable sign-in",
        "Yes, set back to Yes"
      ],
      [
        "Stop provisioning",
        "Yes, turn back on"
      ],
      [
        "Remove from policies",
        "Yes, add back"
      ],
      [
        "Delete enterprise app",
        "For 30 days only"
      ],
      [
        "Permanent delete",
        "No"
      ]
    ]
  },
  "planning": {
    "scope": "Full removal of the CRM from Entra.",
    "stakeholders": [
      "Business owner",
      "IT app owner",
      "Security team",
      "Records or compliance team"
    ],
    "prerequisites": [
      "Cloud Application Administrator or Application Administrator",
      "Conditional Access Administrator for policy changes",
      "Data export completed"
    ],
    "pilot": "Disable sign-in for a week before deleting anything.",
    "rollout": [
      "Disable sign-in.",
      "Stop provisioning.",
      "Clean up policies and credentials.",
      "Delete after the quiet period."
    ],
    "rollback": "Set Enabled for users to sign in back to Yes, or restore the deleted app within 30 days.",
    "monitoring": [
      "Sign-in attempts to the disabled app",
      "Help desk tickets about the old CRM"
    ],
    "risks": [
      {
        "risk": "Deleting too early breaks a hidden integration.",
        "mitigation": "Disable first and watch for failures."
      },
      {
        "risk": "Old credentials stay valid somewhere.",
        "mitigation": "Remove secrets and certificates before deleting."
      }
    ]
  },
  "successCriteria": [
    "Nobody can sign in to the old CRM.",
    "No leftover app, credential or policy in Entra after the 30-day window."
  ],
  "sources": [
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Properties of an enterprise application",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/application-properties",
      "date": "Checked Dec 2026"
    },
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Delete an enterprise application",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/delete-application-portal",
      "date": "Checked Dec 2026"
    },
    {
      "author": "Microsoft Learn",
      "role": "Official documentation",
      "title": "Restore a soft deleted enterprise application",
      "site": "learn.microsoft.com",
      "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/restore-application",
      "date": "Checked Dec 2026"
    }
  ],
  "learnCheck": {
    "status": "match",
    "note": "Learn says to consider deactivating before deleting, that setting Enabled for users to sign in to No stops tokens for users and apps, and that deleted enterprise apps can be restored for 30 days, without their Conditional Access policies.",
    "title": "Delete an enterprise application",
    "url": "https://learn.microsoft.com/entra/identity/enterprise-apps/delete-application-portal"
  }
};

export const APP_LIFECYCLE_SCENARIOS = {
  'APP-01': [lcPlan, lcAccess, lcRetire],
  'APP-03': [lcSso],
  'APP-04': [lcProv],
  'CAB-08': [lcCa],
  'APP-02': [lcIntegrate],
  'APP-09': [lcOperate],
  'GOV-03': [lcReview],
};
