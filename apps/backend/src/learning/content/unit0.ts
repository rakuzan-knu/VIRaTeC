import type { KeyedStop as LearningStopContent } from './types';

export const STOPS: LearningStopContent[] = [
  {
    step: 'Identify',
    title: 'The Gallery',
    blurb: 'Meet the seven kinds of visual.',
    color: 13219583,
    landmark: 'screens',
    steps: [
      {
        id: 'u0-seven-visuals-an-analyst-meets',
        kind: 'lesson',
        prompt: 'Seven visuals an analyst meets.',
        visuals: [],
        points: [
          [
            'Bar and stacked bar',
            'Bars compare amounts. A stacked bar also shows the parts inside each bar.',
          ],
          [
            'Pie chart and line graph',
            'A pie shows parts of one whole. A line shows change over time.',
          ],
          ['Table and map', 'A table keeps exact values. A map shows where.'],
          ['Process diagram', 'Arrows show the steps in order.'],
        ],
      },
      {
        id: 'u0-match-each-visual-to-its-job',
        kind: 'match',
        prompt: 'Match each visual to its job.',
        visuals: [],
        pairs: [
          ['Bar chart', 'Compare amounts'],
          ['Pie chart', 'Parts of a whole'],
          ['Line graph', 'Change over time'],
          ['Map', 'Where it happens'],
        ],
        note: 'Purpose comes first, colour second.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'З’єднайте тип візуалізації з її призначенням.',
          how: ['Ask what question the visual answers.', 'Amounts, parts, time or place?'],
          words: [],
        },
      },
      {
        id: 'u0-you-need-exact-values-for-40-items-which-visual',
        kind: 'choice',
        prompt: 'You need exact values for 40 items. Which visual?',
        visuals: [],
        options: ['Table', 'Pie chart', 'Map'],
        answer: 0,
        note: 'A table keeps every exact value readable.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['Forty slices or bars are hard to read.', 'Which visual keeps numbers as numbers?'],
          words: [],
        },
      },
    ],
  },
  {
    step: 'Read',
    title: 'The Reading Lens',
    blurb: 'Find the right number before you use it.',
    color: 9348863,
    landmark: 'lens',
    steps: [
      {
        id: 'u0-choose-the-year-and-the-channel-first',
        kind: 'lesson',
        prompt: 'Choose the year and the channel first.',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Portal',
                a: 40,
                b: 60,
              },
              {
                label: 'Email',
                a: 30,
                b: 36,
              },
              {
                label: 'Chat',
                a: 20,
                b: 32,
              },
            ],
            options: {
              title: 'Support requests by channel',
              unit: 'Number of requests',
            },
          },
          {
            type: 'keys',
            items: [
              {
                name: '2024',
                tone: 5,
              },
              {
                name: '2025 · fictional training data',
                tone: 1,
              },
            ],
          },
        ],
        points: [
          ['Two years', 'Blue is 2024. Green is 2025.'],
          ['Three channels', 'Portal, Email and Chat are the ways people ask for help.'],
          ['One bar', 'Read the number on top: that is the count of requests.'],
        ],
      },
      {
        id: 'u0-how-many-portal-requests-were-there-in-2025',
        kind: 'numeric',
        prompt: 'How many Portal requests were there in 2025?',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Portal',
                a: 40,
                b: 60,
              },
              {
                label: 'Email',
                a: 30,
                b: 36,
              },
              {
                label: 'Chat',
                a: 20,
                b: 32,
              },
            ],
            options: {
              title: 'Support requests by channel',
              unit: 'Number of requests',
            },
          },
          {
            type: 'keys',
            items: [
              {
                name: '2024',
                tone: 5,
              },
              {
                name: '2025 · fictional training data',
                tone: 1,
              },
            ],
          },
        ],
        answer: 60,
        unit: 'requests',
        note: 'The green bar above Portal reads 60.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: [
            'Find Portal at the bottom.',
            'Use the green bar: 2025.',
            'Type the number on top of it.',
          ],
          words: [['request', 'запит']],
        },
      },
      {
        id: 'u0-which-channel-was-second-largest-in-2025',
        kind: 'choice',
        prompt: 'Which channel was second-largest in 2025?',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Portal',
                a: 40,
                b: 60,
              },
              {
                label: 'Email',
                a: 30,
                b: 36,
              },
              {
                label: 'Chat',
                a: 20,
                b: 32,
              },
            ],
            options: {
              title: 'Support requests by channel',
              unit: 'Number of requests',
            },
          },
          {
            type: 'keys',
            items: [
              {
                name: '2024',
                tone: 5,
              },
              {
                name: '2025 · fictional training data',
                tone: 1,
              },
            ],
          },
        ],
        options: ['Email', 'Chat', 'Portal'],
        answer: 0,
        note: 'Portal 60, Email 36, Chat 32.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: [
            'Look at green bars only.',
            'Order them from tallest to shortest.',
            'Take the second one.',
          ],
          words: [['second-largest', 'другий за величиною']],
        },
      },
    ],
  },
  {
    step: 'Claims',
    title: 'The Scales',
    blurb: 'Fact, inference or unknown.',
    color: 16763299,
    landmark: 'scales',
    steps: [
      {
        id: 'u0-fact-inference-unknown',
        kind: 'lesson',
        prompt: 'Fact, Inference, Unknown.',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Portal',
                a: 40,
                b: 60,
              },
              {
                label: 'Email',
                a: 30,
                b: 36,
              },
              {
                label: 'Chat',
                a: 20,
                b: 32,
              },
            ],
            options: {
              title: 'Support requests by channel',
              unit: 'Number of requests',
            },
          },
          {
            type: 'keys',
            items: [
              {
                name: '2024',
                tone: 5,
              },
              {
                name: '2025 · fictional training data',
                tone: 1,
              },
            ],
          },
        ],
        points: [
          ['Fact', 'You can point at it on the chart.'],
          ['Inference', 'A careful explanation that uses “may” or “might”.'],
          ['Unknown', 'The chart says nothing about it.'],
        ],
      },
      {
        id: 'u0-sort-these-claims-about-the-channels',
        kind: 'sort',
        prompt: 'Sort these claims about the channels.',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Portal',
                a: 40,
                b: 60,
              },
              {
                label: 'Email',
                a: 30,
                b: 36,
              },
              {
                label: 'Chat',
                a: 20,
                b: 32,
              },
            ],
            options: {
              title: 'Support requests by channel',
              unit: 'Number of requests',
            },
          },
          {
            type: 'keys',
            items: [
              {
                name: '2024',
                tone: 5,
              },
              {
                name: '2025 · fictional training data',
                tone: 1,
              },
            ],
          },
        ],
        buckets: ['Fact', 'Inference', 'Unknown'],
        cards: [
          ['Portal received 60 requests in 2025.', 0],
          ['Growth may reflect more online activity.', 1],
          ['Staff shortages caused higher demand.', 2],
          ['Email had fewer requests than Portal.', 0],
          ['Satisfaction improved by 15%.', 2],
        ],
        note: 'Only what the bars show counts as fact.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: [
            'Can you point at it? Fact.',
            'Does it say “may”? Inference.',
            'No data for it at all? Unknown.',
          ],
          words: [['satisfaction', 'задоволеність']],
        },
      },
      {
        id: 'u0-portal-requests-rose-from-40-to-60-people-prefer',
        kind: 'choice',
        prompt:
          'Portal requests rose from 40 to 60. “People prefer Portal because it is faster.” What is this?',
        visuals: [],
        options: [
          'Unknown: the chart counts requests only',
          'A fact from the chart',
          'A simple calculation',
        ],
        answer: 0,
        note: 'Speed and preference were never measured.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Це факт, висновок чи невідоме?',
          how: ['Read every answer before you choose.', 'Keep only what the data can show.'],
          words: [],
        },
      },
    ],
  },
  {
    step: 'Grammar',
    title: 'The Writing Desk',
    blurb: 'Fractions and the words of change.',
    color: 10413782,
    landmark: 'quill',
    steps: [
      {
        id: 'u0-fractions-sound-better-than-long-decimals',
        kind: 'lesson',
        prompt: 'Fractions sound better than long decimals.',
        visuals: [],
        points: [
          ['25%', '“a quarter”'],
          ['33%', '“a third”'],
          ['From … to …', '“Requests rose from 40 to 60.”'],
        ],
      },
      {
        id: 'u0-finish-the-two-sentences',
        kind: 'cloze',
        prompt: 'Finish the two sentences.',
        visuals: [],
        text: 'In 2025, Chat represented ___ of all requests. Portal requests rose ___ 40 ___ 60.',
        answers: ['a quarter', 'from', 'to'],
        extra: ['a third', 'by', 'at'],
        note: 'Share first, then the change with from and to.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: [
            '32 of 128 is one part of four.',
            'The start value takes “from”.',
            'The end value takes “to”.',
          ],
          words: [['represent', 'становити']],
        },
      },
      {
        id: 'u0-email-requests-rose-30-to-36',
        kind: 'choice',
        prompt: 'Email requests rose ___ 30 to 36.',
        visuals: [],
        options: ['from', 'by', 'at'],
        answer: 0,
        note: 'from … to gives both values, by gives the change.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Який прийменник правильний?',
          how: ['Read every answer before you choose.', 'Keep only what the data can show.'],
          words: [],
        },
      },
    ],
  },
  {
    step: 'Insight',
    title: 'The Idea Lamp',
    blurb: 'Calculate, then say the main pattern.',
    color: 13219583,
    landmark: 'bulb',
    steps: [
      {
        id: 'u0-two-calculations-you-will-use-all-course',
        kind: 'lesson',
        prompt: 'Two calculations you will use all course.',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Portal',
                a: 40,
                b: 60,
              },
              {
                label: 'Email',
                a: 30,
                b: 36,
              },
              {
                label: 'Chat',
                a: 20,
                b: 32,
              },
            ],
            options: {
              title: 'Support requests by channel',
              unit: 'Number of requests',
            },
          },
          {
            type: 'keys',
            items: [
              {
                name: '2024',
                tone: 5,
              },
              {
                name: '2025 · fictional training data',
                tone: 1,
              },
            ],
          },
        ],
        points: [
          ['Share of total', 'Part ÷ total × 100. Portal 2025: 60 ÷ 128 ≈ 47%.'],
          ['Growth', '(new − old) ÷ old × 100. Chat: (32 − 20) ÷ 20 = 60%.'],
        ],
      },
      {
        id: 'u0-total-requests-in-2025',
        kind: 'numeric',
        prompt: 'Total requests in 2025?',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Portal',
                a: 40,
                b: 60,
              },
              {
                label: 'Email',
                a: 30,
                b: 36,
              },
              {
                label: 'Chat',
                a: 20,
                b: 32,
              },
            ],
            options: {
              title: 'Support requests by channel',
              unit: 'Number of requests',
            },
          },
          {
            type: 'keys',
            items: [
              {
                name: '2024',
                tone: 5,
              },
              {
                name: '2025 · fictional training data',
                tone: 1,
              },
            ],
          },
        ],
        answer: 128,
        unit: 'requests',
        note: '60 + 36 + 32 = 128.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['Take the three green bars.', 'Add them.'],
          words: [['total', 'усього']],
        },
      },
      {
        id: 'u0-portal-grew-from-40-to-60-by-what-percent',
        kind: 'numeric',
        prompt: 'Portal grew from 40 to 60. By what percent?',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Portal',
                a: 40,
                b: 60,
              },
              {
                label: 'Email',
                a: 30,
                b: 36,
              },
              {
                label: 'Chat',
                a: 20,
                b: 32,
              },
            ],
            options: {
              title: 'Support requests by channel',
              unit: 'Number of requests',
            },
          },
          {
            type: 'keys',
            items: [
              {
                name: '2024',
                tone: 5,
              },
              {
                name: '2025 · fictional training data',
                tone: 1,
              },
            ],
          },
        ],
        answer: 50,
        unit: '%',
        note: '(60 − 40) ÷ 40 × 100 = 50%.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['Difference: 60 − 40.', 'Divide by the old value, 40.', 'Multiply by 100.'],
          words: [],
        },
      },
      {
        id: 'u0-chat-was-32-of-128-requests-what-percent-is-that',
        kind: 'numeric',
        prompt: 'Chat was 32 of 128 requests. What percent is that?',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Portal',
                a: 40,
                b: 60,
              },
              {
                label: 'Email',
                a: 30,
                b: 36,
              },
              {
                label: 'Chat',
                a: 20,
                b: 32,
              },
            ],
            options: {
              title: 'Support requests by channel',
              unit: 'Number of requests',
            },
          },
          {
            type: 'keys',
            items: [
              {
                name: '2024',
                tone: 5,
              },
              {
                name: '2025 · fictional training data',
                tone: 1,
              },
            ],
          },
        ],
        answer: 25,
        unit: '%',
        note: '32 ÷ 128 = one quarter.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['32 ÷ 128.', 'Multiply by 100.'],
          words: [],
        },
      },
      {
        id: 'u0-which-overview-is-strongest-for-2024-to-2025',
        kind: 'choice',
        prompt: 'Which overview is strongest for 2024 to 2025?',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Portal',
                a: 40,
                b: 60,
              },
              {
                label: 'Email',
                a: 30,
                b: 36,
              },
              {
                label: 'Chat',
                a: 20,
                b: 32,
              },
            ],
            options: {
              title: 'Support requests by channel',
              unit: 'Number of requests',
            },
          },
          {
            type: 'keys',
            items: [
              {
                name: '2024',
                tone: 5,
              },
              {
                name: '2025 · fictional training data',
                tone: 1,
              },
            ],
          },
        ],
        options: [
          'The chart is interesting.',
          'Requests rose in all three channels, and Portal remained the largest.',
          'Management should hire five people.',
          'Email caused growth in requests.',
        ],
        answer: 1,
        note: 'An overview states the main pattern without inventing causes.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['An overview describes the whole chart.', 'It gives no advice and no causes.'],
          words: [['overview', 'загальний огляд']],
        },
      },
    ],
  },
  {
    step: 'Pipeline',
    title: 'The Press',
    blurb: 'From raw records to a chart.',
    color: 9348863,
    landmark: 'pipeline',
    steps: [
      {
        id: 'u0-from-raw-records-to-a-chart',
        kind: 'order',
        prompt: 'From raw records to a chart.',
        visuals: [],
        pieces: ['Collect', 'Clean', 'Analyse', 'Visualise'],
        note: 'Clean records before you analyse them.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: [
            'First you need data.',
            'Dirty data must be fixed before any maths.',
            'The picture comes last.',
          ],
          words: [
            ['collect', 'зібрати'],
            ['clean', 'очистити'],
          ],
        },
      },
      {
        id: 'u0-before-or-after-cleaning',
        kind: 'sort',
        prompt: 'Before or after cleaning?',
        visuals: [],
        buckets: ['Before analysis', 'After analysis'],
        cards: [
          ['Remove a duplicate record', 0],
          ['Draw the chart', 1],
          ['Check for missing values', 0],
          ['Write the conclusion', 1],
        ],
        note: 'Quality checks come first.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['A check of the data belongs before.', 'A picture or a conclusion belongs after.'],
          words: [
            ['duplicate', 'дублікат'],
            ['missing', 'відсутній'],
          ],
        },
      },
      {
        id: 'u0-one-request-appears-twice-in-the-raw-records-wha',
        kind: 'choice',
        prompt: 'One request appears twice in the raw records. What do you do before charting?',
        visuals: [],
        options: [
          'Count it once and note the removal',
          'Keep both so the bar is taller',
          'Delete every record from that day',
        ],
        answer: 0,
        note: 'Remove the duplicate and say that you did.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Що робити з дублікатом?',
          how: ['Read every answer before you choose.', 'Keep only what the data can show.'],
          words: [],
        },
      },
    ],
  },
  {
    step: 'AI coach',
    title: 'The Index Engine',
    blurb: 'Check what an assistant claims.',
    color: 16763299,
    landmark: 'aiCore',
    steps: [
      {
        id: 'u0-an-ai-says-portal-requests-doubled-from-40-to-60',
        kind: 'choice',
        prompt: 'An AI says: “Portal requests doubled from 40 to 60.” What do you do?',
        visuals: [],
        options: ['Reject it: that is 50% growth, not double', 'Accept it', 'Delete the chart'],
        answer: 0,
        note: 'Doubled would mean 80.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Дайте відповідь і натисніть Check.',
          how: ['Calculate 40 × 2.', 'Compare with 60.'],
          words: [['doubled', 'подвоїлися']],
        },
      },
      {
        id: 'u0-which-prompt-to-an-ai-coach-is-safest-for-this-c',
        kind: 'choice',
        prompt: 'Which prompt to an AI coach is safest for this chart?',
        visuals: [],
        options: [
          'Here are the values. Check my sentence and list anything they do not show.',
          'Write my whole answer for me.',
          'Tell me why demand grew.',
        ],
        answer: 0,
        note: 'Give the AI the data, ask it to check and keep the decision yourself.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Який запит до ШІ найбезпечніший?',
          how: ['A safe prompt names the data and asks for a check.'],
          words: [],
        },
      },
      {
        id: 'u0-an-assistant-says-chat-grew-by-12-chat-rose-from',
        kind: 'choice',
        prompt: 'An assistant says “Chat grew by 12%.” Chat rose from 20 to 32. What is correct?',
        visuals: [],
        options: [
          'It rose by 12 requests, which is 60%',
          'The assistant is right',
          'It rose by 32%',
        ],
        answer: 0,
        note: '12 ÷ 20 = 60%.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Перевірте твердження помічника.',
          how: ['Read every answer before you choose.', 'Keep only what the data can show.'],
          words: [],
        },
      },
    ],
  },
  {
    step: 'Reflect',
    title: 'The Open Book',
    blurb: 'Write your first data story.',
    color: 10413782,
    landmark: 'book',
    steps: [
      {
        id: 'u0-write-40-70-words-about-the-request-channels',
        kind: 'write',
        prompt: 'Write 40–70 words about the request channels.',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Portal',
                a: 40,
                b: 60,
              },
              {
                label: 'Email',
                a: 30,
                b: 36,
              },
              {
                label: 'Chat',
                a: 20,
                b: 32,
              },
            ],
            options: {
              title: 'Support requests by channel',
              unit: 'Number of requests',
            },
          },
          {
            type: 'keys',
            items: [
              {
                name: '2024',
                tone: 5,
              },
              {
                name: '2025 · fictional training data',
                tone: 1,
              },
            ],
          },
        ],
        min: 40,
        max: 70,
        model:
          'This chart compares support requests by channel in 2024 and 2025. All three channels grew, whereas Portal remained the largest, rising from 40 to 60 requests. Chat showed the fastest relative growth. However, the chart does not show why demand changed. The team could compare these figures with response times before changing staffing.',
        names: 'Names a channel',
        pattern: 'portal|email|chat',
        figures: ['60', '40', '36', '32', '30', '20', '128', '50', '47', '25'],
        placeholder: 'This chart compares support requests…',
      },
      {
        id: 'u0-before-you-finish-which-habits-will-you-keep',
        kind: 'sort',
        prompt: 'Before you finish: which habits will you keep?',
        visuals: [],
        buckets: ['Keep', 'Drop'],
        cards: [
          ['Check the title and units first', 0],
          ['Separate facts from guesses', 0],
          ['Trust every AI sentence', 1],
          ['Name a limit of the data', 0],
          ['Add causes the chart does not show', 1],
        ],
        note: 'These habits travel with you through every unit.',
        guide: {
          todo: 'Answer, then press Check.',
          uk: 'Які звички ви збережете?',
          how: ['Good habits protect the truth of the data.'],
          words: [],
        },
      },
      {
        id: 'u0-your-60-second-data-brief-record-it-listen-back',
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
];
