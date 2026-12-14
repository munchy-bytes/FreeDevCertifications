# Contributing

We welcome contributions from the community! If you'd like to submit a professional certification from a technology provider, professional association, standards body, university or other credible credential issuer,
please make a pull request directly and we'll review it.

If you'd like to suggest a change to the data or the way it's organized here, please one up an issue
first so we can discuss it.

Please note we have a code of conduct. Follow it in all your interactions with the project.

## Credential inclusion policy

FreeDevCertifications is a directory of free professional certifications and substantive professional credentials, not a general online-course directory. Apply this policy to all new entries, including automated maintenance.

**Subject scope:** Scope includes computer science, IT, project/program management, agile and Scrum, management information systems (MIS), business analysis, IT service management, enterprise systems (ERP/CRM), IT governance, audit/risk, process improvement and digital transformation. Professional associations, standards bodies, universities and other credible issuers qualify as well as technology companies; unrelated general management credentials are outside the scope. These subject rules apply equally to the free and discount catalogs. The existing professional-credential and cost rules remain mandatory.

- Include professional certification exams and verified full exam vouchers, including limited-time and eligibility-based offers. Official no-purchase-required exam voucher giveaways may be included as Conditional voucher only when the prize covers the full exam fee; clearly disclose random selection, prize count, eligibility and deadlines. Do not feature giveaways as guaranteed free exams.
- Include course-based credentials only when the issuing provider explicitly presents the credential itself as a professional certificate or professional certification (for example, a Coursera Professional Certificate, ACM Certified Reviewer, or Elsevier Certified Peer Reviewer). The entire required credential pathway, including any assessment and issuance fee, must be available at no cost under the stated eligibility conditions.
- Standalone professional skills assessments and provider-designated professional microcredentials may qualify; do not infer professional status simply because a course has a quiz, badge, or certificate.
- Exclude ordinary online-course completion or participation certificates, free training or exam preparation alone, and courses with paid credential issuance. A reputable provider or an assessed course alone is not sufficient.
- Verify the credential classification, costs, eligibility and current availability using official provider sources. When professional status or free issuance is unclear, hold the listing for verification rather than adding it.

### Funded professional learning programs

Include application-based, fully funded scholarships for relevant Udacity Nanodegrees, Coursera Professional Certificates, edX Professional Certificate programs and equivalent provider-designated professional programs (not individual course-completion certificates). The full credential, all compulsory coursework, assessments/projects, and issuance must be covered without mandatory payment for selected recipients. Use the distinct **Full scholarship** credential type; state eligibility, competitive selection or quotas, sponsor, program(s), geography, application procedure, funding duration and completion deadline in the description. Record official opening and application deadlines in offer.opens and offer.claimBy (ISO dates); use offer.claimClosesAt if an exact cutoff is published. A closed application window belongs in Archive, not Existing vouchers only. Future applications are not active until open. Do not present a scholarship as guaranteed admission, free exam, or an industry certification where it is a professional program certificate.

Partial scholarships and financial assistance for eligible professional programs belong only in Discounts (kind: Financial aid or Partial scholarship), with actual or variable residual cost and clear coverage limits. For course-by-course aid, verify eligibility of the named professional program, explain separate approvals and any uncovered fees; never assume aid covers every course or an entire subscription. Exclude generic free trials, course auditing, training-only access, tuition loans, academic degree scholarships, ordinary course certificates and unverified aggregator claims. Confirm that applications are open and all material terms are current from the provider and sponsor; if sources disagree, hold for verification. Never promote a closed scholarship as active because a landing page still exists.

**Official monitoring sources:** [Udacity scholarships](https://www.udacity.com/scholarships), [AWS AI & ML Scholars](https://aws.amazon.com/about-aws/our-impact/scholars/), [edX Professional Certificates](https://www.edx.org/certificates/professional-certificate), [edX financial assistance](https://courses.edx.org/financial-assistance/), [Coursera Professional Certificates](https://www.coursera.org/professional-certificates), [Coursera financial aid](https://www.coursera.support/s/article/learner-000001455?language=en_US), [Grow with Google scholarships](https://grow.google/intl/en_pk/certificates/) and official regional sponsors such as [Tech Valley](https://techvalley.pk/google-career-certificates/). Source pages alone are not active opportunities. Monitor analogous programs from other credible issuers and regional partners.


### Regional and university continuing education offers

Monitor ZAKA (zaka.ai), recognized universities and their official continuing education, lifelong learning, executive education and professional training centers worldwide, with particular attention to Lebanon and regional partners. Include genuine discounts or scholarships for substantive, provider-designated professional certificates, certifications and structured professional credential programs in the existing subject scope. Verify the actual awarded credential, assessment/project requirements, tuition discount, eligible audience, mandatory fees, cohort dates and application procedure. Separate institution-issued professional credentials from external industry exams; do not claim external exam fees are included without evidence. A verified discount with unpublished amount may be listed as variable (percent: null), with the standard price if available and a clear instruction to obtain a written quote. Exclude ordinary completion/attendance certificates, training-only sales and academic degree tuition discounts; do not infer qualification from a prestigious university name. Standalone academic graduate certificates should be reviewed for professional-program scope before listing.

**Additional official monitoring sources (Lebanon):** [ZAKA](https://zaka.ai/), [ZAKA Certified AI Consultant](https://zaka.ai/certified-ai-consultant/), [ZAKA Machine Learning](https://zaka.ai/machine-learning/), [AUB Continuing Education Center](https://www.aub.edu.lb/cec/Pages/default.aspx), [LAU Academy of Continuing Education](https://ace.lau.edu.lb/), [LAU alumni discounts](https://alumni.lau.edu.lb/relations-office/benefits/discounts.php), [USJ Professional Training Center](https://usj.edu.lb/fr/cfp/mission), [NDU Lifelong Learning Center](https://www.ndu.edu.lb/lifelong-learning-center/home), [Haigazian Adult Education](https://www.haigazian.edu.lb/continuing-education/adult-education-program/upcoming-training/). Discover additional official programs at Lebanese University, Arab Open University Lebanon, Phoenicia University, and other recognized universities. Check official French and Arabic notices as well as English. A monitor source is not itself a live offer. Verify current terms and credential scope before adding.

## Certification discount policy

The separate Discounts page accepts provider-confirmed partial discounts on professional certification exams and eligible professional credential programs, including academic pricing, limited promotions, earned vouchers and verified partial scholarships or financial aid. Never count these as free credentials. Include eligible new, reopened or materially updated discounts in the shared RSS feed with `[Discount]` labeling, remaining cost and eligibility. Do not announce expired, future or existing-voucher-only discounts as new offers; preserve existing event GUIDs. Exclude training-only sales, unverified codes, affiliate links, ordinary course certificates and paid issuance without a genuine discount. Record the percentage when confirmed (otherwise null), remaining cost, eligibility, redemption instructions, claim and exam deadlines when known, official URL and verification date in `docs/discounts.js`. Label existing-voucher-only offers and retain expired offers in the discount history. Use ISO dates for opens, claimBy and examBy when confirmed; leave unknown dates unset. A closed claim window with a still-valid exam deadline is existing-voucher-only, not a new offer. When expiry is confirmed without a fixed date, set status to Expired. Do not fabricate dates or imply that prior purchases or membership are free. Maintain the discount catalog's `addedOn` map using stable offer IDs and actual first-listing ISO dates; never reset dates during reviews. Re-open official terms and double-check changes before committing.

## Pull Request Process

1. Update the README.md with any free certification exam you want to add or update.
2. Make sure the list of programs is still in alphabetical order.
3. Create the pull request and explain your changes. We'll merge it in or reply as quickly as possible.

---------------------------------------------

# Code of Conduct

## Our Pledge

We as members, contributors, and leaders pledge to make participation in our
community a harassment-free experience for everyone, regardless of age, body
size, visible or invisible disability, ethnicity, sex characteristics, gender
identity and expression, level of experience, education, socio-economic status,
nationality, personal appearance, race, religion, or sexual identity
and orientation.

We pledge to act and interact in ways that contribute to an open, welcoming,
diverse, inclusive, and healthy community.

## Our Standards

Examples of behavior that contributes to a positive environment for our
community include:

* Demonstrating empathy and kindness toward other people
* Being respectful of differing opinions, viewpoints, and experiences
* Giving and gracefully accepting constructive feedback
* Accepting responsibility and apologizing to those affected by our mistakes,
  and learning from the experience
* Focusing on what is best not just for us as individuals, but for the
  overall community

Examples of unacceptable behavior include:

* The use of sexualized language or imagery, and sexual attention or
  advances of any kind
* Trolling, insulting or derogatory comments, and personal or political attacks
* Public or private harassment
* Publishing others' private information, such as a physical or email
  address, without their explicit permission
* Other conduct which could reasonably be considered inappropriate in a
  professional setting

## Enforcement Responsibilities

Community leaders are responsible for clarifying and enforcing our standards of
acceptable behavior and will take appropriate and fair corrective action in
response to any behavior that they deem inappropriate, threatening, offensive,
or harmful.

Community leaders have the right and responsibility to remove, edit, or reject
comments, commits, code, wiki edits, issues, and other contributions that are
not aligned to this Code of Conduct, and will communicate reasons for moderation
decisions when appropriate.

## Scope

This Code of Conduct applies within all community spaces, and also applies when
an individual is officially representing the community in public spaces.
Examples of representing our community include using an official e-mail address,
posting via an official social media account, or acting as an appointed
representative at an online or offline event.

## Enforcement

Instances of abusive, harassing, or otherwise unacceptable behavior may be
reported to the community leaders responsible for enforcement at
[INSERT CONTACT METHOD].
All complaints will be reviewed and investigated promptly and fairly.

All community leaders are obligated to respect the privacy and security of the
reporter of any incident.

## Enforcement Guidelines

Community leaders will follow these Community Impact Guidelines in determining
the consequences for any action they deem in violation of this Code of Conduct:

### 1. Correction

**Community Impact**: Use of inappropriate language or other behavior deemed
unprofessional or unwelcome in the community.

**Consequence**: A private, written warning from community leaders, providing
clarity around the nature of the violation and an explanation of why the
behavior was inappropriate. A public apology may be requested.

### 2. Warning

**Community Impact**: A violation through a single incident or series
of actions.

**Consequence**: A warning with consequences for continued behavior. No
interaction with the people involved, including unsolicited interaction with
those enforcing the Code of Conduct, for a specified period of time. This
includes avoiding interactions in community spaces as well as external channels
like social media. Violating these terms may lead to a temporary or
permanent ban.

### 3. Temporary Ban

**Community Impact**: A serious violation of community standards, including
sustained inappropriate behavior.

**Consequence**: A temporary ban from any sort of interaction or public
communication with the community for a specified period of time. No public or
private interaction with the people involved, including unsolicited interaction
with those enforcing the Code of Conduct, is allowed during this period.
Violating these terms may lead to a permanent ban.

### 4. Permanent Ban

**Community Impact**: Demonstrating a pattern of violation of community
standards, including sustained inappropriate behavior,  harassment of an
individual, or aggression toward or disparagement of classes of individuals.

**Consequence**: A permanent ban from any sort of public interaction within
the community.

## Attribution

This Code of Conduct is adapted from the [Contributor Covenant][homepage],
version 2.0, available at
[https://www.contributor-covenant.org/version/2/0/code_of_conduct.html][v2.0].

Community Impact Guidelines were inspired by 
[Mozilla's code of conduct enforcement ladder][Mozilla CoC].

For answers to common questions about this code of conduct, see the FAQ at
[https://www.contributor-covenant.org/faq][FAQ]. Translations are available 
at [https://www.contributor-covenant.org/translations][translations].

[homepage]: https://www.contributor-covenant.org
[v2.0]: https://www.contributor-covenant.org/version/2/0/code_of_conduct.html
[Mozilla CoC]: https://github.com/mozilla/diversity
[FAQ]: https://www.contributor-covenant.org/faq
[translations]: https://www.contributor-covenant.org/translations
