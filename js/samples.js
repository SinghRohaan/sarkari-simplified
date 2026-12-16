// Three made-up sample notices. Departments, numbers and dates are fictional.
// Every `quote` must appear word for word in `original`; tests/samples.test.mjs checks this.

export const samples = {
  scholarship: {
    title: 'Scholarship deadline circular',
    original: [
      'OFFICE OF THE DIRECTOR OF HIGHER EDUCATION (SAMPLE)\nCircular No. DHE/SCH/2026/342    Date: 05/12/2026',
      'Subject: Submission of applications under the Post-Matric Merit Scholarship Scheme for the academic year 2026-27.',
      'All eligible students enrolled in recognised degree and diploma courses are hereby informed that online applications for the Post-Matric Merit Scholarship shall be accepted up to 15th January 2027. Students whose annual family income does not exceed ₹2,50,000 are eligible to apply.',
      'Applicants must upload the income certificate issued by the competent authority, the previous year mark sheet and a bank passbook copy linked with Aadhaar. Heads of institutions shall verify and forward the applications on or before 31st January 2027.',
      'The scholarship amount of ₹12,000 per annum shall be credited directly to the bank account of the beneficiary. Incomplete applications shall be summarily rejected.',
    ],
    summary: {
      says: 'If your family earns ₹2.5 lakh a year or less, you can apply online for a ₹12,000 a year college scholarship until 15 January.',
      who: 'Students in recognised degree or diploma courses whose family income is ₹2,50,000 a year or less.',
      deadlines: [
        { value: '15 Jan 2027', item: 'last day for students to apply online', quote: 'shall be accepted up to 15th January 2027' },
        { value: '31 Jan 2027', item: 'your college must verify and forward it by this date', quote: 'on or before 31st January 2027' },
        { value: '₹12,000', item: 'a year, paid straight into your bank account', quote: 'The scholarship amount of ₹12,000 per annum' },
        { value: '₹2,50,000', item: 'maximum yearly family income to qualify', quote: 'does not exceed ₹2,50,000' },
      ],
      todo: [
        'Get an income certificate if you don\'t have a recent one',
        'Keep last year\'s mark sheet and an Aadhaar-linked bank passbook ready',
        'Apply online before 15 January, and fill every field: incomplete forms are rejected',
        'Ask your college office to forward it before 31 January',
      ],
    },
  },

  propertyTax: {
    title: 'Property tax rebate notice',
    original: [
      'OFFICE OF THE ASSESSOR & COLLECTOR, SAMPLE MUNICIPAL CORPORATION\nNo. PT/REB/2026/1187    Date: 02/12/2026',
      'PUBLIC NOTICE: In pursuance of Resolution No. 412 of the Standing Committee, it is hereby notified that owners of residential properties within corporation limits who remit the entire property tax for the financial year 2026-27 on or before 31st January 2027 shall be entitled to a rebate of 5% (five per cent) on the general tax component.',
      'Properties having a carpet area not exceeding 500 sq. ft. shall additionally be eligible for an exemption of ₹1,000 subject to submission of self-declaration in Form R-2 at the ward office or through the online portal.',
      'Payments received after the stipulated date shall not be considered for rebate under any circumstances. Arrears, if any, must be cleared prior to availing the rebate.',
    ],
    summary: {
      says: 'Pay your full 2026-27 property tax by 31 January and you get 5% off.',
      who: 'Anyone who owns a home within the corporation. Small homes (500 sq. ft. or less) get an extra discount.',
      deadlines: [
        { value: '31 Jan 2027', item: 'last day to pay in full', quote: 'on or before 31st January 2027' },
        { value: '5% off', item: 'the general tax part of your bill', quote: '5% (five per cent) on the general tax component' },
        { value: '₹1,000 extra', item: 'off if your home is 500 sq. ft. or less', quote: 'an exemption of ₹1,000' },
      ],
      todo: [
        'Clear any old unpaid tax first',
        'Small home? Submit Form R-2 at the ward office or online',
        'Pay the full amount before 31 January. Late payments get no discount',
      ],
    },
  },

  rationCard: {
    title: 'Ration card e-KYC notice',
    original: [
      'DEPARTMENT OF FOOD AND CIVIL SUPPLIES (SAMPLE)\nNotice No. FCS/EKYC/2026/77    Date: 28/11/2026',
      'All ration card holders are directed to complete Aadhaar-based e-KYC of every member listed on the ration card. The e-KYC may be completed at the nearest fair price shop through the ePoS device free of cost, or through the official mobile application.',
      'Members whose e-KYC is not completed by 28th February 2027 shall be temporarily removed from the ration card and shall not receive foodgrains from the month of March 2027 until the e-KYC is completed.',
      'Fair price shop dealers shall not charge any fee for e-KYC. Complaints regarding demand of money may be registered on the toll-free helpline 1800-000-0000 (sample).',
    ],
    summary: {
      says: 'Every person on your ration card must do Aadhaar e-KYC by 28 February, or they stop getting rations from March.',
      who: 'Every ration card holder, and every family member listed on the card.',
      deadlines: [
        { value: '28 Feb 2027', item: 'last day to finish e-KYC for every member', quote: 'not completed by 28th February 2027' },
        { value: 'From March', item: 'members without e-KYC stop getting foodgrains', quote: 'shall not receive foodgrains from the month of March 2027' },
        { value: '₹0', item: 'e-KYC is free; the shop can\'t charge you', quote: 'shall not charge any fee for e-KYC' },
      ],
      todo: [
        'Take every family member\'s Aadhaar to your ration shop (or use the official app)',
        'Make sure each person on the card finishes e-KYC, not just the head of family',
        'If the dealer asks for money, complain on the helpline in the notice',
      ],
    },
  },
};
