import { Project, User } from '../types';

export const USERS: User[] = [
  { id: 'u1', name: 'Samuel Corpuz', avatar: '' }, 
  { id: 'u2', name: 'Jonel Madalang', avatar: '' },
  { id: 'u3', name: 'Ram Martinez', avatar: '' }, 
  { id: 'u4', name: 'Mark Francis', avatar: '' },
];

const createDate = (str: string) => new Date(str);

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'DARTS',
    icon: '🎯',
    status: 'In Progress',
    owner: [USERS[3]], 
    priority: 'High',
    duration: 'Jan 1, 2025 → Dec 31, 2025',
    startDate: createDate('2025-01-01'),
    endDate: createDate('2025-12-31'),
    metrics: {
      target: { 
        jan: 90, feb: 92, mar: 95, q1: 95, 
        apr: 95, may: 95, jun: 98, q2: 98, 
        jul: 98, aug: 98, sep: 98, q3: 98, 
        oct: 98, nov: 98, dec: 98, q4: 98 
      },
      accomplishment: { 
        jan: 100, feb: 0, mar: 0, q1: 33, 
        apr: 0, may: 100, jun: 0, q2: 33, 
        jul: 0, aug: 0, sep: 0, q3: 0, 
        oct: 100, nov: 0, dec: 0, q4: 33 
      }
    },
    description: 'Document Archiving and Routing Tracking System',
    about: "Digitalization/Automation of DOH-CHD-CAR Processes.\n\nResponsible: Mar Francis",
    tasks: [
      { id: 't1_1', title: 'System Development', completed: true, assignees: [USERS[3]], status: 'Done', quarter: 'Q1', month: 'jan' },
      { id: 't1_2', title: 'User Training', completed: true, assignees: [USERS[3]], status: 'Done', quarter: 'Q2', month: 'may' },
      { id: 't1_3', title: 'Full Implementation', completed: true, assignees: [USERS[3]], status: 'Done', quarter: 'Q4', month: 'oct' },
    ],
    comments: [],
    history: [],
    attachments: []
  },
  {
    id: 'p2',
    name: 'HRIS',
    icon: '👥',
    status: 'Maintenance',
    owner: [USERS[3], USERS[2], USERS[0]], 
    priority: 'High',
    duration: 'Jan 1, 2025 → Dec 31, 2025',
    startDate: createDate('2025-01-01'),
    endDate: createDate('2025-12-31'),
    metrics: {
      target: { 
        jan: 35, feb: 40, mar: 42, q1: 42, 
        apr: 43, may: 44, jun: 45, q2: 50, 
        jul: 86, aug: 88, sep: 90, q3: 90,
        oct: 90, nov: 90, dec: 90, q4: 90 
      },
      accomplishment: { 
        jan: 100, feb: 41, mar: 42, q1: 42, 
        apr: 43, may: 44, jun: 85, q2: 85,
        jul: 86, aug: 0, sep: 90, q3: 90,
        oct: 90, nov: 90, dec: 90, q4: 90 
      }
    },
    description: 'Human Resource Information System',
    about: "Modules:\n- Remittances, Permanent and JC Monitoring\n- Maintenance and Development\n- Leave Administration",
    tasks: [
      { id: 't2_1', title: 'Remittances Module', completed: true, assignees: [USERS[0]], status: 'Done', quarter: 'Q1', month: 'jan' },
      { id: 't2_2', title: 'Leave Admin Upgrade', completed: false, assignees: [USERS[3]], status: 'In Progress', quarter: 'Q3', month: 'aug' }
    ],
    comments: [],
    history: [],
    attachments: []
  },
  {
    id: 'p3',
    name: 'ICT Ticketing System',
    icon: '🎫',
    status: 'Done',
    owner: [USERS[3]],
    priority: 'Medium',
    duration: 'Jan 1, 2025 → Dec 31, 2025',
    startDate: createDate('2025-01-01'),
    endDate: createDate('2025-12-31'),
    metrics: {
      target: { 
        jan: 90, feb: 92, mar: 95, q1: 95, 
        apr: 95, may: 95, jun: 98, q2: 98,
        jul: 98, aug: 98, sep: 98, q3: 98,
        oct: 98, nov: 98, dec: 98, q4: 98
      },
      accomplishment: { 
        jan: 95, feb: 96, mar: 96, q1: 96, 
        apr: 96, may: 96, jun: 96, q2: 97,
        jul: 97, aug: 97, sep: 97, q3: 97,
        oct: 98, nov: 98, dec: 98, q4: 98
      }
    },
    about: "Internal ticketing system for ICT support requests.",
    tasks: [],
    comments: [],
    history: [],
    attachments: []
  },
  {
    id: 'p4',
    name: 'PR Tracker',
    icon: '📊',
    status: 'In Progress',
    owner: [USERS[3]],
    priority: 'Medium',
    duration: 'Jan 1, 2025 → Dec 31, 2025',
    startDate: createDate('2025-01-01'),
    endDate: createDate('2025-12-31'),
    metrics: {
       target: { 
         jan: 40, feb: 42, mar: 45, q1: 45, 
         apr: 45, may: 50, jun: 60, q2: 60,
         jul: 70, aug: 80, sep: 95, q3: 95,
         oct: 95, nov: 95, dec: 95, q4: 95
       },
       accomplishment: { 
         jan: 45, feb: 48, mar: 49, q1: 49, 
         apr: 50, may: 51, jun: 65, q2: 60,
         jul: 70, aug: 80, sep: 80, q3: 80,
         oct: 80, nov: 80, dec: 80, q4: 80
       }
    },
    about: "Procurement Request Tracking System",
    tasks: [],
    comments: [],
    history: [],
    attachments: []
  },
  {
    id: 'p6',
    name: 'ePayroll System',
    icon: '💰',
    status: 'Maintenance',
    owner: [USERS[0], USERS[3]],
    priority: 'High',
    duration: 'Jan 1, 2025 → Dec 31, 2025',
    startDate: createDate('2025-01-01'),
    endDate: createDate('2025-12-31'),
    metrics: {
      target: { 
        jan: 71, feb: 72, mar: 73, q1: 73, 
        apr: 73, may: 74, jun: 75, q2: 75,
        jul: 80, aug: 82, sep: 87, q3: 87,
        oct: 88, nov: 91, dec: 91, q4: 91
      },
      accomplishment: { 
        jan: 100, feb: 72, mar: 73, q1: 73, 
        apr: 73, may: 74, jun: 75, q2: 75,
        jul: 80, aug: 80, sep: 82, q3: 82,
        oct: 87, nov: 88, dec: 91, q4: 91
      }
    },
    about: "Development of payroll process for creation, updating, auditing and reporting.",
    tasks: [
      { id: 't6_1', title: 'Backend Optimization', completed: true, assignees: [USERS[0]], status: 'Done', quarter: 'Q1', month: 'jan' },
      { id: 't6_2', title: 'Report Generation Module', completed: true, assignees: [USERS[0]], status: 'Done', quarter: 'Q1', month: 'jan' },
    ],
    comments: [],
    history: [],
    attachments: []
  },
  {
    id: 'p13',
    name: 'KIMTS EMR System',
    icon: '🏥',
    status: 'Planning',
    owner: [USERS[3], USERS[2], USERS[0]],
    priority: 'High',
    duration: 'Jan 1, 2025 → Dec 31, 2025',
    startDate: createDate('2025-01-01'),
    endDate: createDate('2025-12-31'),
    metrics: {
      target: { 
        mar: 30, q1: 30, 
        apr: 30, may: 30, jun: 42, q2: 42, 
        jul: 95, aug: 95, sep: 95, q3: 95, 
        oct: 95, nov: 95, dec: 95, q4: 95 
      },
      accomplishment: { 
        mar: 30, q1: 30, 
        apr: 30, may: 30, jun: 32, q2: 32, 
        jul: 75, aug: 90, sep: 90, q3: 90,
        oct: 90, nov: 93, dec: 95, q4: 95
      }
    },
    about: "EMR System Development Series",
    tasks: [],
    comments: [],
    history: [],
    attachments: []
  }
];