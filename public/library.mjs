export const library = [
  {
    name: 'Equipment request',
    icon: 'monitor',
    sections: [
      {
        title: 'Request steps',
        text: 'Open the Demo Service Desk and select Equipment. Choose a device, enter the business reason and delivery location, then submit the request.',
        patterns: [
          /^(?:how|where) (?:do|can|should) i (?:request|order|get|apply for) (?:new )?(?:equipment|hardware|laptop|monitor)$/,
          /^(?:how|where) (?:do|can|should) i (?:submit|file) equipment request$/,
          /^equipment request (?:steps|process)$/,
          /^how to request (?:new )?(?:equipment|laptop|monitor)$/,
          /^what (?:information |details )?do i need (?:for|to submit) equipment request$/,
        ],
      },
      {
        title: 'Approval',
        text: 'Your manager reviews each equipment request. After approval, the Demo IT team schedules delivery.',
        patterns: [
          /^who (?:approves|reviews) (?:equipment|hardware|laptop|monitor)(?: requests?)?$/,
          /^who (?:needs to |has to )approve equipment request$/,
          /^what happens after equipment approval$/,
        ],
      },
    ],
  },
  {
    name: 'VPN access',
    icon: 'shield-check',
    sections: [
      {
        title: 'Prerequisites',
        text: 'Use a Demo-managed laptop and enroll in multi-factor authentication before requesting VPN access.',
        patterns: [
          /^what (?:do i need|is required) (?:for|before requesting) vpn(?: access)?$/,
          /^what are (?:prerequisites|requirements) for vpn(?: access)?$/,
          /^vpn (?:access )?(?:requirements|prerequisites)$/,
          /^do i need (?:mfa|multi factor authentication) for vpn(?: access)?$/,
        ],
      },
      {
        title: 'Access request',
        text: 'In the Demo Service Desk, choose Network, then VPN Access. Enter your device ID and business reason. Submit the form for manager approval.',
        patterns: [
          /^(?:how|where) (?:can|do|should) i (?:request|apply for|get) (?:access to vpn|vpn(?: access)?)$/,
          /^how to request vpn(?: access)?$/,
          /^who approves vpn(?: access)?(?: requests?)?$/,
          /^vpn access (?:steps|process)$/,
          /^what (?:information|details) do i need (?:for|to submit) vpn access request$/,
        ],
      },
    ],
  },
  {
    name: 'Expense report',
    icon: 'receipt',
    sections: [
      {
        title: 'Filing a report',
        text: 'Open Demo Expenses and choose New Report. Enter the date, amount and business purpose for each item. Attach an itemized receipt for every expense and submit for review.',
        patterns: [
          /^(?:how|where) (?:do|can|should) i (?:file|submit|create) (?:expense reports?|expenses)$/,
          /^do i need (?:to attach )?(?:itemized )?receipts?(?: for (?:expense reports?|expenses))?$/,
          /^are (?:itemized )?receipts? required(?: for (?:expenses|expense reports?))?$/,
          /^how to (?:file|submit) expense report$/,
          /^what (?:do i need|is required) (?:for|to file) expense report$/,
        ],
      },
      {
        title: 'Submission deadline',
        text: 'Submit your expense report within 10 calendar days of the purchase date.',
        patterns: [
          /^when (?:is expense report due|is deadline (?:for|to submit) expense reports?|are (?:expenses|expense reports) due|(?:must|should|do) i (?:need to |have to )?(?:submit|file) (?:expense reports?|expenses))$/,
          /^what is (?:deadline (?:for submitting|to submit) expense reports?|deadline for (?:expenses|expense reports?)|expense report deadline)$/,
          /^how (?:long do i have|many days do i have) to (?:submit|file) expense report$/,
          /^expense report deadline$/,
        ],
      },
    ],
  },
];

export function lookup(question) {
  const words = question
    .toLowerCase()
    .trim()
    .replace(/[?.!]$/, '')
    .replaceAll(/what['’]s/g, 'what is')
    .replaceAll('multi-factor', 'multi factor')
    .replace(/\b(a|an|my|the|please)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  // Require the entire question to match. A second, unsupported clause stops the answer.
  const results = [];
  library.forEach((doc, index) => {
    doc.sections.forEach((section, offset) => {
      if (section.patterns.some((pattern) => pattern.test(words))) {
        results.push({
          doc,
          section,
          citation:
            'Demo ' + doc.name + ' §' + (index + 1) + '.' + (offset + 1),
        });
      }
    });
  });
  return results.length === 1 ? results[0] : null;
}

export function metrics(history) {
  const asked = history.length;
  const gaps = history.filter((entry) => !entry.result).length;
  return [
    asked,
    asked - gaps,
    gaps,
    (asked ? Math.round((100 * gaps) / asked) : 0) + '%',
  ];
}
