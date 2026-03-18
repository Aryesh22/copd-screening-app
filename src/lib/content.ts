export const TICKER_ITEMS = [
    { icon: '🩺', text: 'Medically reviewed content' },
    { icon: '👥', text: '50 million monthly readers' },
    { icon: '⭐', text: '19 years of experience' },
    { icon: '🔬', text: '130 medical reviewers in network' },
    { icon: '🏥', text: 'Evidence-based health advice' },
    { icon: '💨', text: 'COPD resources & support' },
];

export interface Article {
    category: string;
    title: string;
    img: string;
    content: string;
    tips: string[];
}

export const TRENDING: Article[] = [
    {
        category: 'COPD',
        title: 'What Is Pursed-Lip Breathing and How Does It Help COPD?',
        img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=600&h=300&fit=crop',
        content: 'Pursed-lip breathing is a simple technique that slows down your breathing, making each breath more effective. It helps COPD patients by keeping airways open longer and releasing trapped air from the lungs.',
        tips: [
            'Relax your neck and shoulder muscles',
            'Breathe in slowly through your nose for 2 counts',
            'Pucker your lips as if you\'re about to whistle',
            'Breathe out slowly through pursed lips for 4 counts',
            'Practice 4–5 times per session, several times a day',
        ],
    },
    {
        category: 'Respiratory',
        title: '7 Best Breathing Exercises to Strengthen Your Lungs',
        img: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=600&h=300&fit=crop',
        content: 'Regular breathing exercises can significantly improve lung capacity and reduce COPD symptoms. These exercises help train the muscles involved in breathing and improve oxygen delivery throughout the body.',
        tips: [
            'Diaphragmatic (belly) breathing',
            'Pursed-lip breathing',
            'Box breathing (4-4-4-4 counts)',
            'Humming breath to open nasal passages',
            'Coordinated breathing during activity',
            'Deep breathing before sleep',
            'Yoga pranayama techniques',
        ],
    },
    {
        category: 'COPD',
        title: 'Early Signs of COPD You Should Never Ignore',
        img: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&h=300&fit=crop',
        content: 'COPD often develops slowly and many people mistake early symptoms for normal aging or minor ailments. Recognizing early signs is critical for getting timely treatment and slowing disease progression.',
        tips: [
            'Chronic cough that won\'t go away',
            'Shortness of breath during light activity',
            'Frequent respiratory infections',
            'Wheezing — a whistling or squeaky sound',
            'Excess mucus production in the morning',
            'Chest tightness, especially in cold air',
        ],
    },
    {
        category: 'Lung Health',
        title: 'Diaphragmatic Breathing: Technique, Benefits & Guide',
        img: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&h=300&fit=crop',
        content: 'Diaphragmatic breathing, also known as belly breathing, strengthens the diaphragm — the primary breathing muscle. For COPD patients, it reduces the work of breathing and improves oxygen efficiency.',
        tips: [
            'Lie on your back with knees slightly bent',
            'Place one hand on your upper chest, one on your belly',
            'Breathe in slowly through your nose — belly rises, chest stays still',
            'Tighten your stomach muscles and exhale through pursed lips',
            'Practice 5–10 minutes, 3–4 times daily',
        ],
    },
];

export interface WellnessItem {
    category: string;
    title: string;
    desc: string;
    color: string;
    icon: string;
    content: string;
    tips: string[];
}

export const WELLNESS: WellnessItem[] = [
    {
        icon: '🍎',
        color: '#10b981',
        category: 'Nutrition',
        title: 'Anti-Inflammatory Foods That Support Lung Health',
        desc: 'Discover which foods reduce airway inflammation and improve breathing capacity.',
        content: 'What you eat directly affects your lung health. Anti-inflammatory foods can reduce airway swelling, improve mucus consistency, and provide antioxidants that protect lung tissue from damage.',
        tips: [
            'Eat fatty fish (salmon, mackerel) 2–3x per week for omega-3s',
            'Include turmeric and ginger in cooking',
            'Berries are packed with lung-protective antioxidants',
            'Leafy greens (spinach, kale) reduce inflammation',
            'Avoid processed foods, excess salt, and sulfites',
            'Stay away from foods that cause bloating — they press on your diaphragm',
        ],
    },
    {
        icon: '🌙',
        color: '#6366f1',
        category: 'Sleep',
        title: 'How Poor Sleep Worsens COPD Symptoms',
        desc: "Sleep apnea and COPD often coexist. Here's how to optimize rest for better breathing.",
        content: "Sleep apnea and COPD together ('overlap syndrome') can significantly worsen oxygen levels during the night. Poor sleep quality reduces immune function and makes daytime breathing harder.",
        tips: [
            'Elevate the head of your bed by 6–8 inches',
            'Avoid alcohol and sedatives before bed',
            'Keep your bedroom cool and well-ventilated',
            'Discuss BiPAP or supplemental oxygen with your doctor',
            'Avoid large meals within 2–3 hours of bedtime',
            'Stick to a consistent sleep schedule',
        ],
    },
    {
        icon: '🏋️',
        color: '#f59e0b',
        category: 'Exercise',
        title: 'Safe Low-Impact Workouts for COPD Patients',
        desc: 'Stay active with these doctor-approved routines tailored to your lung capacity.',
        content: 'Exercise is one of the most beneficial things a COPD patient can do. It strengthens breathing muscles, improves cardiovascular health, and reduces anxiety. Start slow and always coordinate breathing with movement.',
        tips: [
            'Walking is the best low-impact option — start with 10 min/day',
            'Swimming and water aerobics are gentle on lungs',
            'Chair exercises are ideal for severe COPD',
            'Always warm up and cool down slowly',
            'Exhale during exertion, inhale during recovery',
            'Stop if you feel extreme breathlessness or chest pain',
        ],
    },
    {
        icon: '🧠',
        color: '#ec4899',
        category: 'Mental Health',
        title: 'Managing Anxiety & Depression with Chronic Lung Disease',
        desc: 'Mental health strategies that complement your respiratory treatment plan.',
        content: 'Up to 40% of COPD patients experience anxiety or depression. Breathlessness triggers anxiety, which worsens breathlessness — creating a vicious cycle. Breaking this cycle is key to quality of life.',
        tips: [
            'Learn and practice pursed-lip breathing during anxiety episodes',
            'Join a COPD support group (in-person or online)',
            'Cognitive Behavioral Therapy (CBT) is highly effective',
            'Mindfulness and meditation reduce perceived breathlessness',
            'Talk to your doctor about medication if needed',
            'Stay socially connected — isolation worsens depression',
        ],
    },
    {
        icon: '💧',
        color: '#0ea5e9',
        category: 'Hydration',
        title: 'Why Staying Hydrated Keeps Mucus Thin & Airways Clear',
        desc: 'Proper hydration is one of the simplest ways to support daily lung function.',
        content: 'Adequate hydration thins mucus secretions, making them easier to cough up and clear from airways. Dehydration causes mucus to become thick and sticky, blocking airways and increasing infection risk.',
        tips: [
            'Aim for 8 glasses (2 liters) of water daily',
            'Warm fluids like herbal tea help loosen mucus',
            'Reduce caffeine and alcohol — they are dehydrating',
            'Use a humidifier in dry environments',
            'Eat high-water-content foods (cucumber, watermelon)',
            'Drink a glass of warm water first thing every morning',
        ],
    },
    {
        icon: '📊',
        color: '#f97316',
        category: 'Monitoring',
        title: 'How to Track Your Oxygen Levels at Home',
        desc: 'A guide to pulse oximeters, symptoms to watch, and when to call your doctor.',
        content: 'A pulse oximeter is an inexpensive device that clips onto your finger and measures blood oxygen saturation (SpO2). For COPD patients, monitoring oxygen levels helps detect flare-ups early.',
        tips: [
            'Normal SpO2 is 95–100%; COPD patients may have 88–92% baseline',
            'Check at rest, during activity, and after exercise',
            'Call your doctor if SpO2 drops below 88% or your personal baseline',
            'Keep a daily log of your readings to share with your doctor',
            'Ensure the probe is warm and your nail isn\'t painted (affects reading)',
            'Invest in a reliable brand (Masimo, Nonin, or Zacurate)',
        ],
    },
];

export interface Topic {
    label: string;
    img: string;
    bg: string;
    description: string;
    facts: string[];
}

export const TOPICS: Topic[] = [
    {
        label: 'COPD',
        img: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=280&h=340&fit=crop',
        bg: '#e0f2fe',
        description: 'Chronic Obstructive Pulmonary Disease (COPD) is a chronic inflammatory lung disease causing obstructed airflow. It\'s the third leading cause of death worldwide.',
        facts: ['Affects 300+ million people globally', 'Caused mainly by smoking (85–90% of cases)', 'Spirometry test confirms diagnosis', 'Treatable but not curable', 'Pulmonary rehab improves quality of life'],
    },
    {
        label: 'Pulmonary Rehab',
        img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=280&h=340&fit=crop',
        bg: '#d1fae5',
        description: 'Pulmonary Rehabilitation is a medically supervised program combining exercise, education, and support to reduce symptoms and improve quality of life for lung disease patients.',
        facts: ['Reduces COPD hospitalizations by 39%', 'Typically 6–8 weeks, 3 sessions per week', 'Includes breathing exercise training', 'Nutritional counseling included', 'Psychological support provided'],
    },
    {
        label: 'Asthma',
        img: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=280&h=340&fit=crop',
        bg: '#ede9fe',
        description: 'Asthma is a condition in which your airways narrow and swell, producing extra mucus, making breathing difficult. Unlike COPD, asthma attacks are often fully reversible.',
        facts: ['Affects 260 million people worldwide', 'Often triggered by allergens or exercise', 'Inhalers are the primary treatment', 'Can coexist with COPD (ACOS)', 'Childhood asthma may improve with age'],
    },
    {
        label: 'Lung Cancer',
        img: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=280&h=340&fit=crop',
        bg: '#fee2e2',
        description: 'Lung cancer is the leading cause of cancer death globally. COPD patients have a 2–5x higher risk. Early detection through CT screening dramatically improves survival rates.',
        facts: ['Annual CT scan recommended for heavy smokers 50–80', 'COPD is an independent lung cancer risk factor', '5-year survival rate is 26% (all stages)', 'Immunotherapy has improved outcomes', 'Smoking cessation reduces risk significantly'],
    },
    {
        label: 'Sleep Apnea',
        img: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=280&h=340&fit=crop',
        bg: '#fef3c7',
        description: 'Obstructive Sleep Apnea (OSA) causes repeated interruptions in breathing during sleep. When combined with COPD, it\'s called "overlap syndrome" and requires specialized treatment.',
        facts: ['Affects 1 billion people worldwide', '40% of COPD patients also have sleep apnea', 'CPAP/BiPAP therapy is highly effective', 'Untreated OSA worsens heart disease risk', 'Weight loss can reduce severity in some cases'],
    },
];

export const NAV_SECTIONS = [
    { label: 'Health Conditions', items: ['COPD', 'Asthma', 'Lung Cancer', 'Sleep Apnea', 'Pneumonia'], section: 'topics' },
    { label: 'Dashboard', items: ['Overview', 'Medications', 'Breathing', 'Health Log', 'Emergency'], section: 'dashboard' },
    { label: 'Tools', items: ['X-Ray Analysis', 'COPD Assistant'], section: 'tools' },
    { label: 'Featured', items: ['Latest Research', 'Expert Interviews', 'Patient Stories', 'Q&A'], section: 'trending' },
];
