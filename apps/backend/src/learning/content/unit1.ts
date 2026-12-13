import type { KeyedStop as LearningStopContent } from './types';

export const STOPS: LearningStopContent[] = [
  {
    step: 'Observe',
    title: 'The Observatory',
    blurb: 'Read a chart before you interpret it.',
    color: 247274,
    landmark: 'observe',
    steps: [
      {
        id: 'u1-start-from-zero-what-is-a-bar-chart',
        kind: 'lesson',
        prompt: 'Start from zero. What is a bar chart?',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Data prep',
                a: 122,
                b: 158,
              },
              {
                label: 'SQL',
                a: 96,
                b: 111,
              },
              {
                label: 'Dashboards',
                a: 84,
                b: 132,
              },
              {
                label: 'Reports',
                a: 70,
                b: 76,
              },
              {
                label: 'Methods',
                a: 58,
                b: 75,
              },
            ],
            options: {
              title: 'Support tickets by service',
              unit: 'Number of tickets',
            },
          },
          {
            type: 'yearLegend',
          },
        ],
        points: [
          [
            'A chart is a picture of numbers',
            'Instead of reading a list, you compare shapes with your eyes.',
          ],
          [
            'One bar = one thing',
            'Here each name at the bottom is a support service of a university.',
          ],
          [
            'Height = how many',
            'The higher the bar, the more tickets. A ticket is one request for help.',
          ],
          [
            'Two colours = two years',
            'Blue is 2025. Green is 2026. The small squares under the chart tell you that.',
          ],
        ],
      },
      {
        id: 'u1-read-one-bar-in-four-steps',
        kind: 'lesson',
        prompt: 'Read one bar in four steps.',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Data prep',
                a: 122,
                b: 158,
              },
              {
                label: 'SQL',
                a: 96,
                b: 111,
              },
              {
                label: 'Dashboards',
                a: 84,
                b: 132,
              },
              {
                label: 'Reports',
                a: 70,
                b: 76,
              },
              {
                label: 'Methods',
                a: 58,
                b: 75,
              },
            ],
            options: {
              title: 'Support tickets by service',
              unit: 'Number of tickets',
            },
          },
          {
            type: 'yearLegend',
          },
        ],
        points: [
          ['Read the title', 'Support tickets by service: we are counting requests for help.'],
          ['Pick a name at the bottom', 'For example “SQL”.'],
          ['Pick a colour', 'Green means 2026.'],
          [
            'Read the number on top',
            '111. Say it in a sentence: “In 2026, SQL troubleshooting received 111 tickets.”',
          ],
        ],
      },
      {
        id: 'u1-a-director-wants-to-fund-one-service-first-learn',
        kind: 'lesson',
        prompt: 'A director wants to fund one service. First, learn to read the evidence.',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Data prep',
                a: 122,
                b: 158,
              },
              {
                label: 'SQL',
                a: 96,
                b: 111,
              },
              {
                label: 'Dashboards',
                a: 84,
                b: 132,
              },
              {
                label: 'Reports',
                a: 70,
                b: 76,
              },
              {
                label: 'Methods',
                a: 58,
                b: 75,
              },
            ],
            options: {
              title: 'Support tickets by service',
              unit: 'Number of tickets',
            },
          },
          {
            type: 'yearLegend',
          },
        ],
        points: [
          ['Longer bar, larger value', 'A bar chart compares quantities for distinct categories.'],
          [
            'Check before you read',
            'Title, categories, measure, unit, time period, source, zero baseline.',
          ],
          ['A total is only a total', 'It does not measure speed, quality, cost or cause.'],
        ],
      },
      {
        id: 'u1-which-category-received-the-most-tickets-in-2026',
        kind: 'choice',
        prompt: 'Which category received the most tickets in 2026?',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Data prep',
                a: 122,
                b: 158,
              },
              {
                label: 'SQL',
                a: 96,
                b: 111,
              },
              {
                label: 'Dashboards',
                a: 84,
                b: 132,
              },
              {
                label: 'Reports',
                a: 70,
                b: 76,
              },
              {
                label: 'Methods',
                a: 58,
                b: 75,
              },
            ],
            options: {
              title: 'Support tickets by service',
              unit: 'Number of tickets',
            },
          },
          {
            type: 'yearLegend',
          },
        ],
        options: [
          'Dashboard support',
          'Data preparation',
          'SQL troubleshooting',
          'Methodology guidance',
        ],
        answer: 1,
        note: 'Data preparation leads with 158 tickets.',
        guide: {
          todo: 'Tap the one service with the tallest green bar.',
          uk: 'Натисніть службу, у якої найвищий зелений стовпчик.',
          how: [
            'Green bars show 2026. Ignore the blue bars.',
            'Compare the heights of the five green bars.',
            'The number on top of the tallest bar is the biggest one.',
            'Read the name under that bar.',
          ],
          words: [
            ['ticket', 'заявка на допомогу'],
            ['category', 'категорія'],
          ],
        },
      },
      {
        id: 'u1-how-many-more-tickets-than-report-review-did-das',
        kind: 'numeric',
        prompt: 'How many more tickets than report review did dashboard support get in 2026?',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Data prep',
                a: 122,
                b: 158,
              },
              {
                label: 'SQL',
                a: 96,
                b: 111,
              },
              {
                label: 'Dashboards',
                a: 84,
                b: 132,
              },
              {
                label: 'Reports',
                a: 70,
                b: 76,
              },
              {
                label: 'Methods',
                a: 58,
                b: 75,
              },
            ],
            options: {
              title: 'Support tickets by service',
              unit: 'Number of tickets',
            },
          },
          {
            type: 'yearLegend',
          },
        ],
        answer: 56,
        unit: 'tickets',
        note: '132 − 76 = 56 tickets.',
        guide: {
          todo: 'Type one number, then press Check.',
          uk: 'Введіть одне число і натисніть Check.',
          how: [
            'Find the green bar “Dashboards”. Write down its number.',
            'Find the green bar “Reports”. Write down its number.',
            '“How many more” means subtract: bigger number minus smaller number.',
          ],
          words: [
            ['how many more', 'на скільки більше'],
            ['report review', 'перевірка звітів'],
          ],
        },
      },
      {
        id: 'u1-which-statement-is-directly-supported-by-the-cha',
        kind: 'choice',
        prompt: 'Which statement is directly supported by the chart?',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Data prep',
                a: 122,
                b: 158,
              },
              {
                label: 'SQL',
                a: 96,
                b: 111,
              },
              {
                label: 'Dashboards',
                a: 84,
                b: 132,
              },
              {
                label: 'Reports',
                a: 70,
                b: 76,
              },
              {
                label: 'Methods',
                a: 58,
                b: 75,
              },
            ],
            options: {
              title: 'Support tickets by service',
              unit: 'Number of tickets',
            },
          },
          {
            type: 'yearLegend',
          },
        ],
        options: [
          'Demand grew because teaching improved',
          'Data preparation recorded 158 tickets in 2026',
          'Data preparation takes the longest to solve',
        ],
        answer: 1,
        note: 'Only the count is shown. Cause and speed are not measured.',
        guide: {
          todo: 'Pick the sentence you can prove by pointing at a bar.',
          uk: 'Оберіть речення, яке можна довести, показавши на стовпчик.',
          how: [
            'Read each sentence.',
            'Ask: “Can I point at a number on the chart for this?”',
            'The chart shows only counts. It does not show reasons or time.',
          ],
          words: [
            ['statement', 'твердження'],
            ['supported', 'підтверджене'],
            ['because', 'тому що'],
          ],
        },
      },
      {
        id: 'u1-a-colleague-suggests-a-pie-chart-for-12-departme',
        kind: 'choice',
        prompt: 'A colleague suggests a pie chart for 12 department names. What reads better?',
        visuals: [],
        options: [
          'A sorted horizontal bar chart',
          'A 3D pie chart',
          'A stacked column with 12 segments',
        ],
        answer: 0,
        note: 'Long labels and 12 categories need sorted horizontal bars.',
        guide: {
          todo: 'Pick the chart that a tired person could read in five seconds.',
          uk: 'Оберіть діаграму, яку легко прочитати за п’ять секунд.',
          how: [
            '12 slices in a circle look almost the same size.',
            'Long names need a place to fit. Horizontal bars give it.',
            'Sorting from largest to smallest shows the leader at once.',
          ],
          words: [
            ['sorted', 'відсортована'],
            ['horizontal', 'горизонтальна'],
          ],
        },
      },
      {
        id: 'u1-which-format-answers-each-question',
        kind: 'sort',
        prompt: 'Which format answers each question?',
        visuals: [],
        buckets: ['Ranked bars', 'Grouped bars'],
        cards: [
          ['Which service is busiest in 2026?', 0],
          ['What changed inside each service?', 1],
          ['Where is workload concentrated now?', 0],
          ['Which service grew most from 2025?', 1],
        ],
        note: 'One year needs a ranking. A comparison of two years needs grouped bars.',
        guide: {
          todo: 'Put every question card into one of two boxes. Tap a box or drag the card.',
          uk: 'Розкладіть кожне запитання в одну з двох коробок: натисніть на коробку або перетягніть картку.',
          how: [
            'Ranked bars show one year, sorted from biggest to smallest.',
            'Grouped bars put two years side by side.',
            'Question about “now” or “in 2026” only: ranked.',
            'Question about change from 2025: grouped.',
          ],
          words: [
            ['busiest', 'найбільш завантажена'],
            ['workload', 'навантаження'],
          ],
        },
      },
    ],
  },
  {
    step: 'Select',
    title: 'Data Refinery',
    blurb: 'Purge dirty records and pick the right fields.',
    color: 9149439,
    landmark: 'select',
    steps: [
      {
        id: 'u1-where-do-the-bars-come-from-from-a-table',
        kind: 'lesson',
        prompt: 'Where do the bars come from? From a table.',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Year', 'Service', 'Ticket_count'],
              ['2025', 'Data preparation', '122'],
              ['2026', 'Data preparation', '158'],
              ['2026', 'SQL troubleshooting', '111'],
            ],
            flags: [],
          },
        ],
        points: [
          ['A row is one record', 'One line of the table: one year, one service, one number.'],
          [
            'A column is one kind of information',
            'All years are in one column, all numbers in another.',
          ],
          [
            'The chart is drawn from the table',
            'If the table has a mistake, the bar is wrong too.',
          ],
        ],
      },
      {
        id: 'u1-real-records-are-rarely-ready-for-a-chart',
        kind: 'lesson',
        prompt: 'Real records are rarely ready for a chart.',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Problem', 'Better action'],
              ['Duplicate row', 'Check identifiers, exclude it'],
              ['Missing count', 'Mark it missing, never zero'],
              ['Mixed labels', 'Standardise spelling'],
              ['Mixed units', 'Separate or convert'],
            ],
            flags: [],
          },
        ],
        points: [['Keep only valid rows', 'Ten records are valid. Two must not reach your chart.']],
      },
      {
        id: 'u1-two-records-would-poison-your-chart-scan-the-str',
        kind: 'scanner',
        prompt: 'Two records would poison your chart. Scan the stream and eject them.',
        visuals: [],
        guide: {
          todo: 'Tap the two bad cards to throw them out.',
          uk: 'Натисніть на дві погані картки, щоб прибрати їх.',
          how: [
            'Read the code on top of each card, for example R2026-03.',
            'The same code twice means the same ticket group is counted twice. Remove one.',
            'A card with no number cannot be counted. Remove it.',
          ],
          words: [
            ['record', 'запис'],
            ['duplicate', 'дублікат'],
            ['missing', 'відсутній'],
          ],
        },
      },
      {
        id: 'u1-12-columns-arrived-the-question-which-service-re',
        kind: 'sort',
        prompt:
          '12 columns arrived. The question: “Which service received the most tickets in 2026?”',
        visuals: [],
        buckets: ['Chart it', 'Check only', 'Reject'],
        cards: [
          ['Service', 0],
          ['Ticket_count', 0],
          ['Year', 1],
          ['Status', 1],
          ['RecordID', 1],
          ['Campus', 2],
          ['Survey_score', 2],
          ['Priority', 2],
        ],
        note: 'Two fields go on the chart. Others only filter or validate. The rest answer different questions.',
        guide: {
          todo: 'Decide what each column is for. Three boxes.',
          uk: 'Визначте, для чого потрібна кожна колонка. Три коробки.',
          how: [
            'Chart it: the names of the services and the number of tickets. They are drawn.',
            'Check only: helps you filter the year or find mistakes, but is not drawn.',
            'Reject: has nothing to do with this question.',
          ],
          words: [
            ['column', 'колонка'],
            ['reject', 'відхилити'],
            ['survey', 'опитування'],
          ],
        },
      },
      {
        id: 'u1-which-question-can-this-dataset-answer',
        kind: 'choice',
        prompt: 'Which question can this dataset answer?',
        visuals: [],
        options: [
          'Which services need a capacity review because ticket volume changed?',
          'Did users become more satisfied?',
          'Why did students ask for more help?',
        ],
        answer: 0,
        note: 'Counts of tickets can show changes in volume, nothing about satisfaction or cause.',
        guide: {
          todo: 'The data only counts tickets. Pick the question that counting can answer.',
          uk: 'У даних є лише кількість заявок. Оберіть запитання, на яке може відповісти підрахунок.',
          how: [
            'Feelings are not in the table.',
            'Reasons are not in the table.',
            'Changes in the number of tickets are in the table.',
          ],
          words: [
            ['dataset', 'набір даних'],
            ['capacity', 'спроможність команди'],
            ['satisfied', 'задоволені'],
          ],
        },
      },
      {
        id: 'u1-you-find-a-public-chart-to-reuse-what-must-you-r',
        kind: 'choice',
        prompt: 'You find a public chart to reuse. What must you record first?',
        visuals: [],
        options: [
          'Publisher, indicator definition, year, unit, URL and date accessed',
          'Only the chart colours',
          'The most impressive number',
        ],
        answer: 0,
        note: 'A source you cannot trace is not evidence.',
        guide: {
          todo: 'Pick what another person needs to check your source.',
          uk: 'Оберіть те, що потрібно іншій людині, щоб перевірити ваше джерело.',
          how: [
            'Who published it?',
            'What exactly was measured, in which year and unit?',
            'Where is it on the internet and when did you open it?',
          ],
          words: [
            ['publisher', 'видавець'],
            ['indicator', 'показник'],
            ['accessed', 'дата доступу'],
          ],
        },
      },
    ],
  },
  {
    step: 'Build',
    title: 'Chart Forge',
    blurb: 'Forge a chart, then catch one that lies.',
    color: 16747100,
    landmark: 'build',
    steps: [
      {
        id: 'u1-every-chart-is-built-from-three-choices',
        kind: 'lesson',
        prompt: 'Every chart is built from three choices.',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Choice', 'Question to ask', 'Here'],
              ['Categories', 'What do I compare?', 'Service'],
              ['Values', 'What do I measure?', 'Ticket_count'],
              ['Compare by', 'Side by side on what?', 'Year'],
            ],
            flags: [],
          },
        ],
        points: [
          ['Start with the question', 'Read what the director asks, then choose the three fields.'],
          ['Start the axis at zero', 'Otherwise a small difference looks huge.'],
          ['Give it a title, unit and year', 'A reader must understand the chart without you.'],
        ],
      },
      {
        id: 'u1-director-what-changed-inside-each-service-forge',
        kind: 'forge',
        prompt: 'Director: “What changed inside each service?” Forge the chart that answers it.',
        visuals: [],
        guide: {
          todo: 'Choose one button in each of the three rows, then check the chart.',
          uk: 'Виберіть по одній кнопці в кожному з трьох рядів і перевірте графік.',
          how: [
            'Categories = what stands under the bars. The question says “each service”.',
            'Values = what the bar height measures. We count tickets.',
            'Compare by = what gives two bars side by side. “Changed” means two years.',
          ],
          words: [
            ['categories', 'категорії'],
            ['values', 'значення'],
            ['compare by', 'порівняти за'],
          ],
        },
      },
      {
        id: 'u1-drag-the-baseline-and-watch-the-chart-start-lyin',
        kind: 'baseline',
        prompt:
          'Drag the baseline and watch the chart start lying. Then set it where it tells the truth.',
        visuals: [],
        guide: {
          todo: 'Move the slider, look at the sentence above it, then leave the honest value.',
          uk: 'Посуньте повзунок, подивіться на речення над ним і залиште чесне значення.',
          how: [
            'The baseline is the number where the axis starts.',
            'Move it up and small differences look huge.',
            'Bar charts are honest only when the axis starts at zero.',
          ],
          words: [
            ['baseline', 'початок осі'],
            ['ratio', 'співвідношення'],
            ['looks', 'виглядає'],
          ],
        },
      },
      {
        id: 'u1-this-chart-is-broken-in-five-ways-apply-every-re',
        kind: 'repair',
        prompt: 'This chart is broken in five ways. Apply every real fix, and nothing decorative.',
        visuals: [],
        guide: {
          todo: 'Turn on the five buttons that help the reader. Leave decoration off.',
          uk: 'Увімкніть п’ять кнопок, які допомагають читачеві. Прикраси не вмикайте.',
          how: [
            'Does the axis start at zero?',
            'Does the title say what you found?',
            'Are names, unit and year written in full?',
            '3D effects and a TOTAL bar make reading harder.',
          ],
          words: [
            ['axis', 'вісь'],
            ['unit', 'одиниця вимірювання'],
            ['headline', 'заголовок'],
          ],
        },
      },
      {
        id: 'u1-figure-headline-for-the-director-which-is-best',
        kind: 'choice',
        prompt: 'Figure headline for the director. Which is best?',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Data prep',
                a: 158,
              },
              {
                label: 'SQL',
                a: 111,
              },
              {
                label: 'Dashboards',
                a: 132,
              },
              {
                label: 'Reports',
                a: 76,
              },
              {
                label: 'Methods',
                a: 75,
              },
            ],
            options: {
              title: 'Support tickets, 2026',
              unit: 'Number of tickets',
            },
          },
        ],
        options: [
          'A Chart',
          'Data preparation leads support demand in 2026',
          'Our team is failing',
          'Changes',
        ],
        answer: 1,
        note: 'A decision headline states a factual finding without inventing a cause.',
        guide: {
          todo: 'Pick the title that already tells the answer.',
          uk: 'Оберіть заголовок, який уже містить відповідь.',
          how: ['A good title has: who leads, in what, and when.', 'No opinions and no drama.'],
          words: [
            ['finding', 'висновок'],
            ['demand', 'попит'],
          ],
        },
      },
      {
        id: 'u1-stacked-or-grouped-workshops-have-online-and-on',
        kind: 'sort',
        prompt: 'Stacked or grouped? Workshops have online and on-campus registrations.',
        visuals: [],
        buckets: ['Stacked', 'Grouped'],
        cards: [
          ['Which workshop had the largest total?', 0],
          ['Which mode was more popular inside each workshop?', 1],
          ['How is each total divided?', 0],
          ['Compare online numbers across workshops precisely', 1],
        ],
        note: 'Stacked shows totals and composition. Grouped compares the individual modes.',
        guide: {
          todo: 'Sort each question into Stacked or Grouped.',
          uk: 'Розкладіть запитання: складені чи згруповані стовпчики.',
          how: [
            'Stacked: one bar made of parts. Good for “how big is the whole”.',
            'Grouped: parts stand side by side. Good for “which part is bigger”.',
          ],
          words: [
            ['stacked', 'складені один на одному'],
            ['grouped', 'поруч групами'],
            ['total', 'разом'],
          ],
        },
      },
    ],
  },
  {
    step: 'Quantify',
    title: 'Number Reactor',
    blurb: 'Absolute, relative and share of total.',
    color: 11926119,
    landmark: 'numbers',
    steps: [
      {
        id: 'u1-three-measures-answer-three-different-questions',
        kind: 'lesson',
        prompt: 'Three measures answer three different questions.',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Measure', 'Formula'],
              ['Absolute change', 'new − old'],
              ['Relative change', '(new − old) ÷ old × 100'],
              ['Share of total', 'category ÷ all, same period × 100'],
            ],
            flags: [],
          },
        ],
        points: [
          ['Dashboard support', '132 − 84 = 48 tickets, and 48 ÷ 84 = 57.1%.'],
          [
            'Percentage points',
            'Only for differences between percentages, never for ticket counts.',
          ],
        ],
      },
      {
        id: 'u1-worked-example-1-absolute-change-sql-went-from-9',
        kind: 'lesson',
        prompt: 'Worked example 1: absolute change. SQL went from 96 to 111.',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Step', 'Do this', 'Result'],
              ['1', 'Find the old number (2025)', '96'],
              ['2', 'Find the new number (2026)', '111'],
              ['3', 'new − old', '111 − 96 = 15'],
            ],
            flags: [],
          },
        ],
        points: [['Say it', '“SQL troubleshooting received 15 more tickets.”']],
      },
      {
        id: 'u1-worked-example-2-relative-change-the-same-sql-nu',
        kind: 'lesson',
        prompt: 'Worked example 2: relative change. The same SQL numbers, now in percent.',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Step', 'Do this', 'Result'],
              ['1', 'new − old', '15'],
              ['2', 'divide by the OLD number', '15 ÷ 96 = 0.156'],
              ['3', 'multiply by 100', '15.6%'],
            ],
            flags: [],
          },
        ],
        points: [
          ['Say it', '“SQL tickets rose by 15.6%.”'],
          ['Common mistake', 'Dividing by the new number. Always divide by the old one.'],
        ],
      },
      {
        id: 'u1-worked-example-3-share-of-total-how-big-is-sql-i',
        kind: 'lesson',
        prompt: 'Worked example 3: share of total. How big is SQL in 2026?',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Step', 'Do this', 'Result'],
              ['1', 'Take the part', '111'],
              ['2', 'Take the whole (all five, 2026)', '552'],
              ['3', 'part ÷ whole × 100', '20.1%'],
            ],
            flags: [],
          },
        ],
        points: [['Say it', '“SQL accounted for just over one fifth of all tickets.”']],
      },
      {
        id: 'u1-before-you-calculate-drag-each-dot-to-where-you',
        kind: 'predict',
        prompt:
          'Before you calculate: drag each dot to where you think 2026 landed, then lock it in.',
        visuals: [],
        guide: {
          todo: 'Drag each round dot up or down. There is no wrong guess. Then press Lock my guess.',
          uk: 'Перетягніть кожну круглу точку вгору або вниз. Тут немає неправильної відповіді.',
          how: [
            'The blue bar is 2025.',
            'Think how much each service could grow.',
            'After you lock it, the real 2026 bars appear.',
          ],
          words: [
            ['guess', 'припущення'],
            ['landed', 'в результаті стало'],
          ],
        },
      },
      {
        id: 'u1-absolute-change-for-report-review-70-76',
        kind: 'numeric',
        prompt: 'Absolute change for report review (70 → 76)?',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Data prep',
                a: 122,
                b: 158,
              },
              {
                label: 'SQL',
                a: 96,
                b: 111,
              },
              {
                label: 'Dashboards',
                a: 84,
                b: 132,
              },
              {
                label: 'Reports',
                a: 70,
                b: 76,
              },
              {
                label: 'Methods',
                a: 58,
                b: 75,
              },
            ],
            options: {
              title: 'Support tickets by service',
              unit: 'Number of tickets',
            },
          },
          {
            type: 'yearLegend',
          },
        ],
        answer: 6,
        unit: 'tickets',
        note: '76 − 70 = +6 tickets.',
        guide: {
          todo: 'Type how many tickets were added.',
          uk: 'Введіть, на скільки заявок стало більше.',
          how: ['Old number: 70. New number: 76.', 'Formula: new − old.'],
          words: [['absolute change', 'абсолютна зміна']],
        },
      },
      {
        id: 'u1-relative-change-for-methodology-guidance-58-75-o',
        kind: 'numeric',
        prompt: 'Relative change for methodology guidance (58 → 75)? One decimal.',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Data prep',
                a: 122,
                b: 158,
              },
              {
                label: 'SQL',
                a: 96,
                b: 111,
              },
              {
                label: 'Dashboards',
                a: 84,
                b: 132,
              },
              {
                label: 'Reports',
                a: 70,
                b: 76,
              },
              {
                label: 'Methods',
                a: 58,
                b: 75,
              },
            ],
            options: {
              title: 'Support tickets by service',
              unit: 'Number of tickets',
            },
          },
          {
            type: 'yearLegend',
          },
        ],
        answer: 29.3,
        unit: '%',
        note: '17 ÷ 58 × 100 = 29.3%.',
        guide: {
          todo: 'Type the growth in percent, with one digit after the dot.',
          uk: 'Введіть приріст у відсотках з однією цифрою після крапки.',
          how: [
            'First subtract: 75 − 58.',
            'Divide the result by the OLD number, 58.',
            'Multiply by 100 and round to one decimal.',
          ],
          words: [
            ['relative change', 'відносна зміна'],
            ['decimal', 'знак після крапки'],
          ],
        },
      },
      {
        id: 'u1-dashboard-support-what-share-of-all-552-tickets',
        kind: 'numeric',
        prompt: 'Dashboard support: what share of all 552 tickets in 2026? One decimal.',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Data prep',
                a: 122,
                b: 158,
              },
              {
                label: 'SQL',
                a: 96,
                b: 111,
              },
              {
                label: 'Dashboards',
                a: 84,
                b: 132,
              },
              {
                label: 'Reports',
                a: 70,
                b: 76,
              },
              {
                label: 'Methods',
                a: 58,
                b: 75,
              },
            ],
            options: {
              title: 'Support tickets by service',
              unit: 'Number of tickets',
            },
          },
          {
            type: 'yearLegend',
          },
        ],
        answer: 23.9,
        unit: '%',
        note: '132 ÷ 552 = 23.9%, just under one quarter.',
        guide: {
          todo: 'Type which percent of all tickets belongs to dashboard support.',
          uk: 'Введіть, який відсоток усіх заявок припадає на дашборди.',
          how: [
            'Part: 132. Whole: 552.',
            'Divide the part by the whole.',
            'Multiply by 100 and round to one decimal.',
          ],
          words: [['share', 'частка']],
        },
      },
      {
        id: 'u1-romania-89-2-and-poland-86-4-use-the-internet-ro',
        kind: 'choice',
        prompt: 'Romania 89.2% and Poland 86.4% use the Internet. Romania is higher by…',
        visuals: [],
        options: ['2.8 percentage points', '2.8 percent', '2.8 users'],
        answer: 0,
        note: 'A difference between two percentages is measured in percentage points.',
        guide: {
          todo: 'Pick the correct unit for the difference of two percentages.',
          uk: 'Оберіть правильну одиницю для різниці двох відсотків.',
          how: [
            '89.2 − 86.4 = 2.8.',
            'When both numbers are already percentages, their difference is in points.',
          ],
          words: [['percentage points', 'відсоткові пункти']],
        },
      },
      {
        id: 'u1-is-the-ratio-claim-valid',
        kind: 'sort',
        prompt: 'Is the ratio claim valid?',
        visuals: [],
        buckets: ['Valid', 'Broken'],
        cards: [
          ['40 is twice as many as 20', 0],
          ['45 is three times as many as 15', 0],
          ['132 is twice as many as 84', 1],
          ['23.9% is just over one quarter', 1],
          ['138 of 552 is exactly a quarter', 0],
          ['Dashboard support doubled from 84 to 132', 1],
        ],
        note: '132 ÷ 84 = 1.57, not 2. 23.9% is under a quarter.',
        guide: {
          todo: 'Check each claim with a calculator. True goes to Valid, false to Broken.',
          uk: 'Перевірте кожне твердження. Правда — у Valid, неправда — у Broken.',
          how: [
            '“Twice as many” means big ÷ small = 2.',
            '“A quarter” means exactly 25%.',
            'Doubled means the new number is two times the old one.',
          ],
          words: [
            ['twice', 'удвічі'],
            ['quarter', 'чверть'],
            ['doubled', 'подвоїлось'],
          ],
        },
      },
    ],
  },
  {
    step: 'Express',
    title: 'Voice Tower',
    blurb: 'Comparative English that survives a fact-check.',
    color: 16765286,
    landmark: 'express',
    steps: [
      {
        id: 'u1-say-it-in-english-five-patterns-are-enough',
        kind: 'lesson',
        prompt: 'Say it in English: five patterns are enough.',
        visuals: [
          {
            type: 'table',
            rows: [
              ['You want to say', 'Pattern', 'Example'],
              ['bigger', 'more … than', 'SQL got more tickets than Reports.'],
              ['smaller', 'fewer … than', 'Reports got fewer tickets than SQL.'],
              ['the biggest', 'the most …', 'Data preparation got the most tickets.'],
              ['change', 'rose / fell by …', 'SQL rose by 15 tickets.'],
              ['part of all', 'accounted for …', 'SQL accounted for one fifth.'],
            ],
            flags: [],
          },
        ],
        points: [
          ['Short adjectives', 'high, higher, the highest. Never “more higher” or “most highest”.'],
        ],
      },
      {
        id: 'u1-link-each-analyst-word-to-its-evidence',
        kind: 'match',
        prompt: 'Link each analyst word to its evidence.',
        visuals: [],
        pairs: [
          ['outpace', 'grow faster than another'],
          ['lag behind', 'stay below the leader'],
          ['account for', 'make up a share of a total'],
          ['a twofold increase', 'from 20 to 40'],
          ['whereas', 'contrasts two facts'],
          ['roughly one third', 'about 32%'],
        ],
        note: 'These chunks carry most bar-chart reports.',
        guide: {
          todo: 'Tap a word on the left, then its meaning on the right.',
          uk: 'Натисніть слово зліва, потім його значення справа.',
          how: [
            'Start with the words you know.',
            'The last pairs become easy when fewer cards remain.',
          ],
          words: [
            ['outpace', 'випереджати'],
            ['lag behind', 'відставати'],
            ['account for', 'становити'],
            ['whereas', 'тоді як'],
          ],
        },
      },
      {
        id: 'u1-claim-1-name-the-winner-of-growth',
        kind: 'claim',
        prompt: 'Claim 1: name the winner of growth.',
        visuals: [],
        fields: [
          {
            title: 'Service',
            options: [
              'Data preparation',
              'SQL troubleshooting',
              'Dashboard support',
              'Report review',
              'Methodology guidance',
            ],
          },
          {
            title: 'Verb phrase',
            options: ['grew the most', 'grew the least'],
          },
        ],
        answer: [2, 0],
        claim: 0,
        guide: {
          todo: 'Build a true sentence with the buttons, then press Say it.',
          uk: 'Складіть правдиве речення з кнопок і натисніть Say it.',
          how: [
            'Growth = 2026 minus 2025 for each service.',
            'Calculate it for all five.',
            'Choose the service and the phrase that match the numbers.',
          ],
          words: [
            ['grew the most', 'зросла найбільше'],
            ['grew the least', 'зросла найменше'],
          ],
        },
      },
      {
        id: 'u1-claim-2-compare-two-services-in-2026',
        kind: 'claim',
        prompt: 'Claim 2: compare two services in 2026.',
        visuals: [],
        fields: [
          {
            title: 'First service',
            options: [
              'Data preparation',
              'SQL troubleshooting',
              'Dashboard support',
              'Report review',
              'Methodology guidance',
            ],
          },
          {
            title: 'Verb',
            options: ['outpaced', 'lagged behind'],
          },
          {
            title: 'Second service',
            options: [
              'Data preparation',
              'SQL troubleshooting',
              'Dashboard support',
              'Report review',
              'Methodology guidance',
            ],
          },
        ],
        answer: [3, 1, 0],
        claim: 1,
        guide: {
          todo: 'Pick two different services and the correct verb.',
          uk: 'Оберіть дві різні служби та правильне дієслово.',
          how: [
            'Look only at the green 2026 bars.',
            '“Outpaced”: the first one is bigger.',
            '“Lagged behind”: the first one is smaller.',
          ],
          words: [
            ['outpaced', 'випередила'],
            ['lagged behind', 'відстала'],
          ],
        },
      },
      {
        id: 'u1-claim-3-describe-a-share-of-all-552-tickets',
        kind: 'claim',
        prompt: 'Claim 3: describe a share of all 552 tickets.',
        visuals: [],
        fields: [
          {
            title: 'Service',
            options: [
              'Data preparation',
              'SQL troubleshooting',
              'Dashboard support',
              'Report review',
              'Methodology guidance',
            ],
          },
          {
            title: 'Share',
            options: ['just over one quarter', 'just under one quarter', 'just over one fifth'],
          },
        ],
        answer: [2, 1],
        claim: 2,
        guide: {
          todo: 'Pick a service and the phrase that matches its share.',
          uk: 'Оберіть службу та фразу, що відповідає її частці.',
          how: [
            'Share = 2026 number ÷ 552 × 100.',
            '25% is one quarter, 20% is one fifth.',
            '“Just over” is a little more, “just under” is a little less.',
          ],
          words: [
            ['just over', 'трохи більше ніж'],
            ['just under', 'трохи менше ніж'],
            ['one fifth', 'одна п’ята'],
          ],
        },
      },
      {
        id: 'u1-build-the-sentence',
        kind: 'order',
        prompt: 'Build the sentence.',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Data prep',
                a: 122,
                b: 158,
              },
              {
                label: 'SQL',
                a: 96,
                b: 111,
              },
              {
                label: 'Dashboards',
                a: 84,
                b: 132,
              },
              {
                label: 'Reports',
                a: 70,
                b: 76,
              },
              {
                label: 'Methods',
                a: 58,
                b: 75,
              },
            ],
            options: {
              title: 'Support tickets by service',
              unit: 'Number of tickets',
            },
          },
          {
            type: 'yearLegend',
          },
        ],
        pieces: [
          'Dashboard support',
          'received',
          '48 more tickets',
          'than',
          'in the previous year.',
        ],
        note: 'Exact difference plus comparator.',
        guide: {
          todo: 'Tap the pieces in the correct order.',
          uk: 'Натискайте частини речення у правильному порядку.',
          how: [
            'Who? (subject)',
            'Did what? (verb)',
            'How much? (number)',
            'Compared with what? (than …)',
          ],
          words: [
            ['than', 'ніж'],
            ['previous year', 'попередній рік'],
          ],
        },
      },
      {
        id: 'u1-fix-it-dashboard-support-was-the-most-fastest-gr',
        kind: 'choice',
        prompt: 'Fix it: “Dashboard support was the most fastest growing.”',
        visuals: [],
        options: [
          'Dashboard support was the fastest-growing service',
          'Dashboard support was the more fastest service',
          'Dashboard support was most fast growing',
        ],
        answer: 0,
        note: 'Never stack “most” on a superlative.',
        guide: {
          todo: 'Pick the sentence without the grammar mistake.',
          uk: 'Оберіть речення без граматичної помилки.',
          how: [
            'Short adjective: fast, faster, the fastest.',
            '“Fastest” already means “the most fast”, so “most” is not needed.',
          ],
          words: [['fastest-growing', 'що росте найшвидше']],
        },
      },
      {
        id: 'u1-which-verb-fits-158-tickets-rather-than-132',
        kind: 'choice',
        prompt: 'Which verb fits “158 tickets rather than 132”?',
        visuals: [],
        options: ['exceeded', 'outperformed'],
        answer: 0,
        note: '“Outperform” suggests better performance. More tickets is not better work.',
        guide: {
          todo: 'Pick the neutral verb.',
          uk: 'Оберіть нейтральне дієслово.',
          how: ['“Exceed” only says a number is bigger.', '“Outperform” says the work is better.'],
          words: [
            ['exceed', 'перевищувати'],
            ['outperform', 'працювати краще'],
          ],
        },
      },
      {
        id: 'u1-complete-the-analyst-report',
        kind: 'cloze',
        prompt: 'Complete the analyst report.',
        visuals: [],
        text: 'In 2026, data preparation recorded the ___ ticket count. Dashboard support grew ___ 48 requests. It ___ almost one quarter of all tickets, ___ report review represented a smaller share. The data ___ that capacity planning deserves attention.',
        answers: ['highest', 'by', 'accounted for', 'whereas', 'suggests'],
        extra: ['proves', 'because', 'more'],
        note: '“Suggests” is cautious. “Proves” claims too much.',
        guide: {
          todo: 'Tap a word, it goes into the next empty gap.',
          uk: 'Натисніть слово, і воно стане у наступний пропуск.',
          how: [
            'Read the whole text first.',
            'Highest = number one. By = the size of the change.',
            'Accounted for = was this part of the whole.',
            'Suggests is careful. Proves is too strong.',
          ],
          words: [
            ['suggests', 'вказує на'],
            ['proves', 'доводить'],
            ['deserves attention', 'потребує уваги'],
          ],
        },
      },
    ],
  },
  {
    step: 'Verify',
    title: 'Truth Court',
    blurb: 'Fact, Inference, Unknown. Judge the AI too.',
    color: 16739229,
    landmark: 'verify',
    steps: [
      {
        id: 'u1-three-kinds-of-sentences-do-not-mix-them',
        kind: 'lesson',
        prompt: 'Three kinds of sentences. Do not mix them.',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Kind', 'Test', 'Example'],
              ['Fact', 'I can see it on the chart', 'SQL had 111 tickets in 2026.'],
              ['Inference', 'A careful idea with “may”', 'SQL may need more tutors.'],
              ['Unknown', 'The chart says nothing about it', 'Students liked the help.'],
            ],
            flags: [],
          },
        ],
        points: [
          [
            'More tickets is not bad work',
            'It can mean more students, harder tasks or a better known service.',
          ],
          ['AI can be wrong too', 'Check every number an assistant gives you against the chart.'],
        ],
      },
      {
        id: 'u1-court-is-in-session-what-can-the-data-prove',
        kind: 'sort',
        prompt: 'Court is in session. What can the data prove?',
        visuals: [],
        buckets: ['Fact', 'Inference', 'Unknown'],
        cards: [
          ['Dashboard support reached 132 tickets', 0],
          ['Every service recorded more tickets in 2026', 0],
          ['The team may need extra support hours', 1],
          ['Reviewing resolution times might help planning', 1],
          ['A new AI tool caused the increase', 2],
          ['Students became less skilled', 2],
        ],
        note: 'Facts come from the counts. Inferences need “may” and a check. Unknowns need new data.',
        guide: {
          todo: 'Sort each sentence: Fact, Inference or Unknown.',
          uk: 'Розкладіть речення: факт, припущення чи невідомо.',
          how: [
            'Fact: you can see the number on the chart.',
            'Inference: a careful idea with “may” or “might”.',
            'Unknown: the chart has no information about it at all.',
          ],
          words: [
            ['fact', 'факт'],
            ['inference', 'обережний висновок'],
            ['cause', 'спричинити'],
          ],
        },
      },
      {
        id: 'u1-your-ai-coach-made-suggestions-you-decide',
        kind: 'sort',
        prompt: 'Your AI coach made suggestions. You decide.',
        visuals: [],
        buckets: ['Accept', 'Revise', 'Reject'],
        cards: [
          ['“Specify the denominator for 57.1%.”', 0],
          ['“Dashboard support increased by 48 tickets.”', 0],
          ['“The chart proves poor performance.”', 1],
          ['“Demand exploded in all categories.”', 2],
          ['“All categories doubled.”', 2],
          ['“Use ‘marginally’ for the 57.1% change.”', 2],
        ],
        note: 'An AI assertion is not evidence. Check every number yourself.',
        guide: {
          todo: 'Accept what is true, revise what is half true, reject what is false.',
          uk: 'Прийміть правду, виправте напівправду, відхиліть неправду.',
          how: [
            'Check every number on the chart.',
            'Accept: true and clear.',
            'Revise: the topic is right, the wording is too strong.',
            'Reject: the numbers say the opposite.',
          ],
          words: [
            ['accept', 'прийняти'],
            ['revise', 'переробити'],
            ['marginally', 'ледь-ледь'],
          ],
        },
      },
      {
        id: 'u1-manager-more-tickets-prove-the-service-is-failin',
        kind: 'choice',
        prompt: 'Manager: “More tickets prove the service is failing.” Your reply?',
        visuals: [
          {
            type: 'note',
            who: 'Manager',
            text: 'More tickets prove the service is failing.',
          },
        ],
        options: [
          '“Ticket volume rose, but it does not measure quality. Resolution times would help us judge.”',
          '“Yes, the team is clearly inefficient.”',
          '“No, more tickets always mean students are happier.”',
        ],
        answer: 0,
        note: 'Separate observation from evaluation and name the missing data.',
        guide: {
          todo: 'Pick a polite and honest answer.',
          uk: 'Оберіть ввічливу й чесну відповідь.',
          how: ['Say what you know.', 'Say what you do not know.', 'Say which data would help.'],
          words: [
            ['failing', 'не справляється'],
            ['resolution time', 'час вирішення'],
          ],
        },
      },
      {
        id: 'u1-why-is-a-report-about-dashboard-support-alone-in',
        kind: 'choice',
        prompt: 'Why is a report about dashboard support alone incomplete?',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Data prep',
                a: 122,
                b: 158,
              },
              {
                label: 'SQL',
                a: 96,
                b: 111,
              },
              {
                label: 'Dashboards',
                a: 84,
                b: 132,
              },
              {
                label: 'Reports',
                a: 70,
                b: 76,
              },
              {
                label: 'Methods',
                a: 58,
                b: 75,
              },
            ],
            options: {
              title: 'Support tickets by service',
              unit: 'Number of tickets',
            },
          },
          {
            type: 'yearLegend',
          },
        ],
        options: [
          'It hides that data preparation is still the largest workload',
          'Dashboard support did not grow',
          'One category is always enough',
        ],
        answer: 0,
        note: 'Cherry-picking confuses “fastest-growing” with “largest”.',
        guide: {
          todo: 'Look at all five services and find what such a report hides.',
          uk: 'Подивіться на всі п’ять служб і знайдіть, що приховує такий звіт.',
          how: [
            'Which service grew the fastest?',
            'Which service is still the biggest?',
            'Are they the same one?',
          ],
          words: [
            ['incomplete', 'неповний'],
            ['hides', 'приховує'],
          ],
        },
      },
      {
        id: 'u1-what-would-you-ask-for-before-hiring-more-staff',
        kind: 'choice',
        prompt: 'What would you ask for before hiring more staff?',
        visuals: [],
        options: [
          'Resolution time, complexity and staff hours',
          'A brighter chart',
          'Another copy of the same counts',
        ],
        answer: 0,
        note: 'Counts alone cannot show workload per person.',
        guide: {
          todo: 'Pick the data that shows how hard the work is.',
          uk: 'Оберіть дані, які показують, наскільки важка робота.',
          how: [
            'A ticket count does not say how long one ticket takes.',
            'You need time, difficulty and available people.',
          ],
          words: [
            ['staff', 'персонал'],
            ['complexity', 'складність'],
            ['hire', 'наймати'],
          ],
        },
      },
    ],
  },
  {
    step: 'Tell',
    title: 'The Boardroom',
    blurb: 'Boss level: deliver your data story.',
    color: 13079295,
    landmark: 'tell',
    steps: [
      {
        id: 'u1-a-data-story-has-five-parts-here-is-one-sentence',
        kind: 'lesson',
        prompt: 'A data story has five parts. Here is one sentence for each.',
        visuals: [
          {
            type: 'table',
            rows: [
              ['Part', 'Example sentence'],
              ['Context', 'This chart compares support tickets in 2025 and 2026.'],
              ['Main point', 'Demand grew in every service.'],
              ['Evidence', 'Dashboard support rose from 84 to 132.'],
              ['Caution', 'The chart does not show why.'],
              ['Implication', 'The team should check resolution times.'],
            ],
            flags: [],
          },
        ],
        points: [['One idea per sentence', 'Short sentences are easier to say and to hear.']],
      },
      {
        id: 'u1-structure-your-story-before-you-write-it',
        kind: 'order',
        prompt: 'Structure your story before you write it.',
        visuals: [],
        pieces: ['Context', 'Main point', 'Evidence', 'Caution', 'Implication'],
        note: 'Problem, pattern, proof, limit, next question.',
        guide: {
          todo: 'Tap the five parts in the order a director should hear them.',
          uk: 'Натисніть п’ять частин у тому порядку, в якому їх має почути директор.',
          how: [
            '1. Context: what the chart is about.',
            '2. Main point: the most important finding.',
            '3. Evidence: the numbers that prove it.',
            '4. Caution: what the data does not show.',
            '5. Implication: what to do next.',
          ],
          words: [
            ['context', 'контекст'],
            ['evidence', 'докази'],
            ['caution', 'застереження'],
            ['implication', 'що з цього випливає'],
          ],
        },
      },
      {
        id: 'u1-write-your-brief-for-the-director-90-110-words',
        kind: 'write',
        prompt: 'Write your brief for the director: 90–110 words.',
        visuals: [
          {
            type: 'bars',
            groups: [
              {
                label: 'Data prep',
                a: 122,
                b: 158,
              },
              {
                label: 'SQL',
                a: 96,
                b: 111,
              },
              {
                label: 'Dashboards',
                a: 84,
                b: 132,
              },
              {
                label: 'Reports',
                a: 70,
                b: 76,
              },
              {
                label: 'Methods',
                a: 58,
                b: 75,
              },
            ],
            options: {},
          },
          {
            type: 'yearLegend',
          },
        ],
        min: 90,
        max: 110,
        model:
          'This chart compares support tickets across five services in 2025 and 2026. Every service recorded more requests in 2026. The largest rise was in dashboard support, which grew from 84 to 132 tickets, an increase of 48. Data preparation, however, remained the largest category at 158, whereas report review added only 6. These figures suggest growing pressure on some services, but they do not show whether requests became more complex or staff worked more slowly. Before changing staffing, the team should compare ticket volumes with resolution times and available staff hours.',
        names: 'Names a service',
        pattern: 'data preparation|sql|dashboard|report review|methodology',
        figures: null,
        placeholder: 'This chart compares support ticket volumes across…',
        guide: {
          todo: 'Write five short sentences or more in English. The green checks show what is still missing.',
          uk: 'Напишіть англійською п’ять або більше коротких речень. Зелені позначки показують, чого ще бракує.',
          how: [
            'This chart compares … across five services in 2025 and 2026.',
            'The largest rise was in …, which grew from … to …',
            '… remained the largest category at …, whereas …',
            'These figures do not show …',
            'The team should compare … with …',
          ],
          words: [
            ['brief', 'коротке повідомлення'],
            ['compare', 'порівнювати'],
            ['however', 'однак'],
          ],
        },
      },
      {
        id: 'u1-your-60-second-data-brief-record-it-listen-back',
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
