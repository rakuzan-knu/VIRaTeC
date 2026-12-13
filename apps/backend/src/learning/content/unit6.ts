import type { KeyedStop as LearningStopContent } from './types';

export const STOPS: LearningStopContent[] = [
  {
    step: 'Observe',
    title: 'The Index Wall',
    blurb: 'Rows, columns, exact values.',
    color: 16765286,
    landmark: 'monoliths',
    steps: [
      {
        id: 'u6-start-from-zero-how-do-you-read-a-table',
        kind: 'lesson',
        prompt: 'Start from zero. How do you read a table?',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        points: [
          ['A row', 'One support level (tier) in one quarter. This table shows Q4.'],
          ['A column', 'One measure for every tier.'],
          ['SLA', 'A promise to solve a ticket in time. SLA % = within SLA ÷ resolved.'],
          ['Red numbers', 'They crossed a warning line: SLA below 85% or mean above 12 hours.'],
        ],
      },
      {
        id: 'u6-what-is-one-observation-in-this-data',
        kind: 'choice',
        prompt: 'What is one observation in this data?',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        options: ['An employee', 'A team in one quarter', 'One ticket', 'The whole year'],
        answer: 1,
        note: 'Tickets are grouped by tier and quarter.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['What does one row describe?'],
          words: [
            ['observation', 'спостереження'],
            ['tier', 'рівень підтримки'],
          ],
        },
      },
      {
        id: 'u6-how-many-tickets-did-l2-resolve-in-q4',
        kind: 'numeric',
        prompt: 'How many tickets did L2 resolve in Q4?',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        answer: 250,
        unit: 'tickets',
        note: 'Row L2, column Resolved.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['Find the L2 row.', 'Move to the Resolved column.'],
          words: [['resolved', 'вирішені']],
        },
      },
    ],
  },
  {
    step: 'Build',
    title: 'The Counting Frame',
    blurb: 'Pick the columns and weigh them.',
    color: 16758891,
    landmark: 'abacus',
    steps: [
      {
        id: 'u6-what-is-the-denominator-of-the-sla-rate',
        kind: 'choice',
        prompt: 'What is the denominator of the SLA rate?',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        options: ['Received tickets', 'Resolved tickets', 'Staff', 'Mean hours'],
        answer: 1,
        note: 'Within SLA counts only resolved tickets.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['Which number is divided by which?'],
          words: [['denominator', 'знаменник']],
        },
      },
      {
        id: 'u6-needed-for-the-sla-rate',
        kind: 'sort',
        prompt: 'Needed for the SLA rate?',
        visuals: [],
        buckets: ['Needed', 'Not needed'],
        cards: [
          ['Within SLA', 0],
          ['Resolved', 0],
          ['Received', 1],
          ['Mean hours', 1],
        ],
        note: 'SLA % = Within SLA ÷ Resolved.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['Only the two numbers of the fraction.'],
          words: [],
        },
      },
      {
        id: 'u6-big-teams-must-weigh-more',
        kind: 'lesson',
        prompt: 'Big teams must weigh more.',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        points: [
          ['Overall SLA', 'All within SLA ÷ all resolved.'],
          ['Do not average percentages', '(90 + 84 + 70) ÷ 3 is wrong: L1 did far more tickets.'],
        ],
      },
      {
        id: 'u6-how-many-tickets-were-resolved-in-q4-by-all-tier',
        kind: 'numeric',
        prompt: 'How many tickets were resolved in Q4 by all tiers?',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        answer: 900,
        unit: 'tickets',
        note: '500 + 250 + 150 = 900.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['Add the Resolved column.'],
          words: [],
        },
      },
      {
        id: 'u6-overall-q4-sla-rate-in',
        kind: 'numeric',
        prompt: 'Overall Q4 SLA rate, in %?',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        answer: 85,
        unit: '%',
        note: '765 ÷ 900 = 85%.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['Add Within SLA: 765.', 'Divide by 900.', 'Multiply by 100.'],
          words: [],
        },
      },
      {
        id: 'u6-l3-sla-rate-105-of-150-in',
        kind: 'numeric',
        prompt: 'L3 SLA rate: 105 of 150. In %?',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        answer: 70,
        unit: '%',
        note: '105 ÷ 150 = 70%.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['105 ÷ 150 × 100.'],
          words: [],
        },
      },
    ],
  },
  {
    step: 'Express',
    title: 'The Scribe',
    blurb: 'Report without copying the table.',
    color: 10413782,
    landmark: 'quill',
    steps: [
      {
        id: 'u6-pick-the-significant-information',
        kind: 'lesson',
        prompt: 'Pick the significant information.',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        points: [
          ['Highest and lowest', 'Name the extremes.'],
          ['Against the target', 'Above, at or below.'],
          ['One overall figure', 'Then the exception.'],
        ],
      },
      {
        id: 'u6-summarise-q4',
        kind: 'cloze',
        prompt: 'Summarise Q4.',
        visuals: [],
        text: 'Overall, 85% of tickets met the SLA. L1 performed ___, at 90%, ___ L3 fell ___ the target, at 70%.',
        answers: ['best', 'whereas', 'below'],
        extra: ['worse', 'because', 'above'],
        note: 'Extreme, contrast, position against target.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['A superlative first.', 'Then a contrast word.', '70 is under 85.'],
          words: [],
        },
      },
      {
        id: 'u6-which-statement-is-significant',
        kind: 'choice',
        prompt: 'Which statement is significant?',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        options: [
          'L3 met only 70%, far below the 85% target.',
          'L1 received 520 tickets, L2 260, L3 160.',
          'The table has six columns.',
        ],
        answer: 0,
        note: 'Significant means it matters for a decision.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['Which one would a manager act on?'],
          words: [['significant', 'суттєвий']],
        },
      },
    ],
  },
  {
    step: 'Think',
    title: 'The Comparator',
    blurb: 'Scan down, compare across.',
    color: 9348863,
    landmark: 'scales',
    steps: [
      {
        id: 'u6-which-tier-missed-the-sla-target-most',
        kind: 'choice',
        prompt: 'Which tier missed the SLA target most?',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        options: ['L3', 'L2', 'L1'],
        answer: 0,
        note: '70% is 15 points below 85%.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['The target is 85%.', 'Find the lowest SLA %.'],
          words: [['target', 'ціль']],
        },
      },
      {
        id: 'u6-match-each-tier-with-its-q4-mean-time',
        kind: 'match',
        prompt: 'Match each tier with its Q4 mean time.',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        pairs: [
          ['L1', '4 hours'],
          ['L2', '9 hours'],
          ['L3', '24 hours'],
        ],
        note: 'Higher tiers take longer.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['Use the last column.'],
          words: [],
        },
      },
      {
        id: 'u6-how-did-l3-mean-time-change-from-q1-to-q4',
        kind: 'choice',
        prompt: 'How did L3 mean time change from Q1 to Q4?',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Q1', 'Q2', 'Q3', 'Q4'],
              ['L1 received', '400', '440', '480', '520'],
              ['L2 received', '200', '220', '240', '260'],
              ['L3 received', '100', '120', '140', '160'],
              ['L3 mean hours', '20', '21', '22', '24'],
            ],
            flags: [],
          },
        ],
        options: ['Rose from 20 to 24 hours', 'Fell', 'Stayed at 20'],
        answer: 0,
        note: '20, 21, 22, 24: rising every quarter.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['Read the last row from left to right.'],
          words: [['quarter', 'квартал']],
        },
      },
    ],
  },
  {
    step: 'Tell',
    title: 'The Briefing Horn',
    blurb: 'Turn the table into a decision.',
    color: 16746167,
    landmark: 'megaphone',
    steps: [
      {
        id: 'u6-structure-the-60-second-briefing',
        kind: 'order',
        prompt: 'Structure the 60-second briefing.',
        visuals: [],
        pieces: [
          'Period and unit',
          'Overall result',
          'Weakest tier',
          'What we do not know',
          'Next step',
        ],
        note: 'Scope, headline, exception, limit, action.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['Say which quarter first.'],
          words: [],
        },
      },
      {
        id: 'u6-write-40-80-words-about-q4-support-performance',
        kind: 'write',
        prompt: 'Write 40–80 words about Q4 support performance.',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        min: 40,
        max: 80,
        model:
          'In Q4, 85% of 900 resolved tickets met the SLA. L1 performed best at 90%, whereas L3 reached only 70% and averaged 24 hours. However, the table does not show why L3 was slower. The team should collect ticket severity records before changing staffing.',
        names: 'Names a tier',
        pattern: 'l1|l2|l3',
        figures: ['85', '900', '765', '90', '84', '70', '24'],
        placeholder: 'In Q4, …',
      },
      {
        id: 'u6-your-60-second-data-brief-record-it-listen-back',
        kind: 'speak',
        prompt: 'Your 60-second data brief. Record it, listen back, then send it.',
        visuals: [],
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Запишіть коротку усну доповідь на 60 секунд.',
          how: [
            'Press Record and allow the microphone.',
            'Follow the five points on the screen.',
            'Listen once, then press Check.',
          ],
          words: [],
        },
      },
    ],
  },
  {
    step: 'Verify',
    title: 'The Seal',
    blurb: 'A red number is a question.',
    color: 11926119,
    landmark: 'shield',
    steps: [
      {
        id: 'u6-sort-these-support-claims',
        kind: 'sort',
        prompt: 'Sort these support claims.',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        buckets: ['Fact', 'Inference', 'Unknown'],
        cards: [
          ['L2 met 84% in Q4.', 0],
          ['L3 tickets may be more complex.', 1],
          ['Poor staffing caused L3’s 24 hours.', 2],
          ['L1 received 520 tickets in Q4.', 0],
          ['Customers are unhappy with L3.', 2],
        ],
        note: 'The table has no column for causes or feelings.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['A cell shows it: Fact.', '“may”: Inference.', 'No column: Unknown.'],
          words: [['staffing', 'укомплектованість персоналом']],
        },
      },
      {
        id: 'u6-an-ai-says-l1-and-l3-differ-statistically-signif',
        kind: 'choice',
        prompt: 'An AI says L1 and L3 differ “statistically significantly”. Verdict?',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Tier', 'Received', 'Resolved', 'Within SLA', 'SLA %', 'Mean h'],
              ['L1', '520', '500', '450', '90%', '4'],
              ['L2', '260', '250', '210', '84%', '9'],
              ['L3', '160', '150', '105', '70%', '24'],
            ],
            flags: [
              [1, 4],
              [2, 4],
              [2, 5],
            ],
          },
        ],
        options: [
          'Reject: no statistical test was run',
          'Accept, 90 is much more than 70',
          'Revise to “hugely”',
        ],
        answer: 0,
        note: 'A big gap is not a test.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['Was any test calculated?'],
          words: [],
        },
      },
      {
        id: 'u6-l3-met-the-sla-for-70-of-tickets-the-lowest-tier',
        kind: 'choice',
        prompt:
          'L3 met the SLA for 70% of tickets, the lowest tier. What is the best next question?',
        visuals: [],
        options: [
          'Are L3 tickets more complex than the others?',
          'Who should be blamed?',
          'How do we hide the red number?',
        ],
        answer: 0,
        note: 'A low value starts an investigation.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Яке запитання поставити далі?',
          how: ['Read every answer before you choose.', 'Keep only what the data can show.'],
          words: [],
        },
      },
    ],
  },
];
