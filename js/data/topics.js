/**
 * topics.js - Topic Definitions for Edexcel International GCSE 4CP0
 * Complete Paper 1 & Paper 2 Syllabus
 */

const TOPICS = [
    {
        id: 'introduction',
        name: 'Introduction to CS',
        icon: '🎯',
        color: '#6366f1',
        paper: 'Foundation',
        description: 'What is Computer Science? Core concepts, history, and why it matters',
        subtopics: [
            'What is Computer Science?',
            'Key Terminology',
            'History of Computing',
            'Why Study Computer Science?',
            'The Computing Cycle'
        ]
    },
    {
        id: 'problem-solving',
        name: 'Problem Solving',
        icon: '🧩',
        color: '#3b82f6',
        paper: 'Paper 1 & 2',
        description: 'Algorithms, flowcharts, searching & sorting, decomposition, abstraction',
        subtopics: [
            'Algorithms & Flowcharts',
            'Pseudocode',
            'Linear Search',
            'Binary Search',
            'Bubble Sort',
            'Merge Sort',
            'Decomposition',
            'Abstraction'
        ]
    },
    {
        id: 'programming',
        name: 'Programming',
        icon: '💻',
        color: '#10b981',
        paper: 'Paper 2 (Practical)',
        description: 'Data types, variables, selection, iteration, arrays, functions, file handling, string manipulation',
        subtopics: [
            'Data Types',
            'Variables & Constants',
            'Operators',
            'Selection (IF/ELSE)',
            'Iteration (Loops)',
            'Arrays',
            'Functions & Procedures',
            'String Handling',
            'File Handling',
            'Validation',
            'Testing'
        ]
    },
    {
        id: 'data',
        name: 'Data Representation',
        icon: '📊',
        color: '#f59e0b',
        paper: 'Paper 1',
        description: 'Binary, hex, ASCII, Unicode, images, sound, compression, encryption',
        subtopics: [
            'Binary Numbers',
            'Hexadecimal',
            'Binary Addition',
            'Binary Shifts',
            'ASCII & Unicode',
            'Images',
            'Sound',
            'Compression',
            'Encryption'
        ]
    },
    {
        id: 'computers',
        name: 'Computer Systems',
        icon: '🖥️',
        color: '#ef4444',
        paper: 'Paper 1',
        description: 'Architecture, CPU, memory, storage, logic gates, software, translators',
        subtopics: [
            'Von Neumann Architecture',
            'CPU Components',
            'Fetch-Decode-Execute Cycle',
            'Primary Storage',
            'Secondary Storage',
            'System Software',
            'Utility Software',
            'Logic Gates',
            'Translators'
        ]
    },
    {
        id: 'networks',
        name: 'Networks & Internet',
        icon: '🌐',
        color: '#f97316',
        paper: 'Paper 1',
        description: 'LAN/WAN, topologies, hardware, protocols, TCP/IP, security threats, prevention',
        subtopics: [
            'Network Types (LAN/WAN)',
            'Network Topologies',
            'Network Hardware',
            'Protocols',
            'Security Threats',
            'Security Prevention'
        ]
    },
    {
        id: 'databases',
        name: 'Databases',
        icon: '🗄️',
        color: '#ef4444',
        paper: 'Extra',
        description: 'Database concepts, tables, keys, SQL queries, validation',
        subtopics: [
            'Database Concepts',
            'Primary & Foreign Keys',
            'SQL Queries',
            'Data Validation in Databases'
        ]
    },
    {
        id: 'web-development',
        name: 'Web Development',
        icon: '🌍',
        color: '#14b8a6',
        paper: 'Paper 1',
        description: 'HTML structure, tags, CSS styling, web page creation',
        subtopics: [
            'HTML Basics',
            'CSS Basics'
        ]
    },
    {
        id: 'boolean-logic',
        name: 'Boolean Logic',
        icon: '🔣',
        color: '#f97316',
        paper: 'Paper 1',
        description: 'Boolean expressions, truth tables, logic operators',
        subtopics: [
            'Boolean Expressions',
            'Truth Tables'
        ]
    },
    {
        id: 'bigger-picture',
        name: 'The Bigger Picture',
        icon: '🌍',
        color: '#06b6d4',
        paper: 'Paper 1',
        description: 'Environmental impact, ethics, AI, copyright, automation, digital currency',
        subtopics: [
            'Environmental Impact',
            'Ethical Issues',
            'Copyright & Licensing',
            'Artificial Intelligence',
            'Automation & Robotics',
            'Digital Currency'
        ]
    },
    {
        id: 'exam-tips',
        name: 'Exam Tips',
        icon: '📝',
        color: '#fbbf24',
        paper: 'Paper 1 & 2',
        description: 'Command words, answer templates, calculations, code and 6-mark answers',
        subtopics: [
            'Command Words',
            'Exam Technique',
            'Answer Templates',
            'Calculation Questions',
            'Algorithm & Code Questions',
            'Extended Answers',
            'Mark Scheme Advice',
            'Common Mistakes'
        ]
    }
];

// Helper function to get topic by ID
const getTopicById = (id) => TOPICS.find(t => t.id === id);

// Helper function to get topic color
const getTopicColor = (id) => getTopicById(id)?.color || '#6b7280';

// Helper function to get all subtopics for a topic
const getSubtopics = (topicId) => getTopicById(topicId)?.subtopics || [];

// ---------- every section of the notes also has a page of its own ----------
// scripts/build-notes.js makes them from the same notes, so Google can find them and
// anybody can read them: /notes/<topic>/<section>/. A new name means a new address.
const TOPIC_PAGE = { data: 'data-representation', computers: 'computer-systems' };      // the other topics use their id
const pageName = (text) => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const notePage = (topicId, section) => `/notes/${TOPIC_PAGE[topicId] || topicId}/${section ? `${pageName(section)}/` : ''}`;

// The other way round: #learn/data-representation/images is the topic "data", section "Images"
const findNote = (topicPage, sectionPage) => {
    const topic = TOPICS.find(t => notePage(t.id) === `/notes/${topicPage}/`);
    if (!topic) return null;
    const sections = Object.keys((typeof NOTES !== 'undefined' && NOTES[topic.id]) || {});
    return { topic: topic.id, subtopic: sections.find(s => pageName(s) === sectionPage) };
};
