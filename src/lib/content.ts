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
    symptoms?: string[];
    facts: string[];
}

export const TOPICS: Topic[] = [
    {
        label: 'COPD',
        img: '/images/copd-hero.png',
        bg: '#e0f2fe',
        description: 'Chronic Obstructive Pulmonary Disease (COPD) is a progressive lung condition that gradually makes breathing more difficult due to damaged airways and lung tissue, leading to reduced airflow and less efficient oxygen exchange. It encompasses conditions like emphysema and chronic bronchitis, and was the fourth leading cause of death globally in 2021.',
        symptoms: [
            'Persistent cough that won\'t go away',
            'Shortness of breath, especially during physical activity',
            'Wheezing and chest tightness',
            'Frequent respiratory infections',
            'Excess mucus (sputum) production',
            'Fatigue and unintended weight loss in later stages',
        ],
        facts: [
            'Affected approximately 213 million people globally as of 2021 (Wikipedia)',
            'Was the 4th leading cause of death worldwide in 2021, causing ~3.65 million deaths (Wikipedia)',
            'Tobacco smoking is the most significant risk factor, linked to over 70% of cases in high-income countries (Wikipedia)',
            'Indoor air pollution from burning biomass fuels is a major risk factor in developing countries (Wikipedia)',
            'Almost 90% of COPD deaths in people under 70 occur in low- and middle-income countries (Wikipedia)',
            'Spirometry test is used to confirm diagnosis; treatable but not curable (Wikipedia)',
        ],
    },
    {
        label: 'Asthma',
        img: '/images/asthma-hero.png',
        bg: '#ede9fe',
        description: 'Asthma is a common long-term inflammatory disease of the airways characterised by variable and recurring symptoms including wheezing, coughing, chest tightness, and shortness of breath. During an asthma attack, the airways become swollen, narrow, and produce excess mucus, making it difficult to breathe. It is the most common chronic disease among children.',
        symptoms: [
            'Recurrent episodes of wheezing',
            'Persistent or intermittent cough (especially at night or early morning)',
            'Chest tightness and shortness of breath',
            'Rapid breathing and difficulty exhaling',
            'Symptoms triggered by allergens, cold air, exercise, or infections',
        ],
        facts: [
            'Affected approximately 262 million people worldwide in 2019 and caused ~461,000 deaths (Wikipedia)',
            'Prevalence varies significantly between countries, ranging from 1% to 29% (Wikipedia)',
            'More common in boys during childhood, but more prevalent in women during adulthood (Wikipedia)',
            'Caused by a combination of genetic and environmental factors, including allergens and air pollution (Wikipedia)',
            'Low- and middle-income countries account for over 80% of asthma-related mortality (Wikipedia)',
            'Diagnosis is based on symptom patterns, response to therapy, and spirometry testing (Wikipedia)',
        ],
    },
    {
        label: 'Lung Cancer',
        img: '/images/lung-cancer.png',
        bg: '#fee2e2',
        description: 'Lung cancer is the most diagnosed and deadliest cancer globally. Smoking is the leading cause, responsible for approximately 85% of all cases. The disease is often diagnosed at advanced stages when treatment options are limited, but early detection through CT screening can dramatically improve survival rates.',
        symptoms: [
            'A persistent cough that does not go away',
            'Coughing up blood (haemoptysis)',
            'Unexplained shortness of breath and chest pain',
            'Hoarseness and unexplained weight loss',
            'Bone pain and headaches',
            'Recurrent respiratory infections such as bronchitis or pneumonia',
        ],
        facts: [
            '2.2 million cases reported globally in 2020, resulting in 1.8 million deaths (Wikipedia)',
            'Smoking is responsible for approximately 85% of all lung cancer cases (Wikipedia)',
            'Average age of diagnosis is 70 years; rare in individuals younger than 40 (Wikipedia)',
            'Around 19% of individuals diagnosed survive five years from diagnosis across all stages (Wikipedia)',
            'Earliest stage (IA1) has a 92% five-year survival vs. 0% at stage IVB (Wikipedia)',
            'Two main types: non-small cell lung carcinoma (NSCLC) and small cell lung carcinoma (SCLC) (Wikipedia)',
        ],
    },
    {
        label: 'Sleep Apnea',
        img: 'https://images.unsplash.com/photo-1531353826977-0941b4779a1c?w=560&h=480&fit=crop',
        bg: '#fef3c7',
        description: 'Obstructive Sleep Apnea (OSA) is a common sleep-related breathing disorder characterised by recurrent episodes of complete or partial obstruction of the upper airway during sleep. These episodes lead to reduced or absent airflow, causing drops in blood oxygen saturation and disrupted sleep, with significant cardiovascular and neurocognitive consequences.',
        symptoms: [
            'Loud snoring and witnessed breathing pauses during sleep',
            'Gasping or choking sounds during sleep',
            'Excessive daytime sleepiness and fatigue',
            'Morning headaches and dry mouth upon waking',
            'Difficulty concentrating and mood changes',
            'Insomnia and increased blood pressure',
        ],
        facts: [
            'Estimated to affect 936 million to 1 billion people aged 30–69 globally (Wikipedia)',
            'More common in men than women, with approximately a 2:1 ratio (Wikipedia)',
            'Obesity is a major risk factor, present in 60–70% of individuals with OSA (Wikipedia)',
            'Untreated OSA increases risk of heart attack, stroke, hypertension, and heart failure (Wikipedia)',
            'Common symptoms include loud snoring, witnessed breathing pauses, and excessive daytime sleepiness (Wikipedia)',
            'CPAP/BiPAP therapy is the primary and highly effective treatment (Wikipedia)',
        ],
    },
    {
        label: 'Pneumonia',
        img: '/images/pneumonia.png',
        bg: '#dcfce7',
        description: 'Pneumonia is an inflammatory condition of the lung primarily affecting the small air sacs known as alveoli. These alveoli become inflamed and can fill with pus and fluid, making breathing painful and limiting oxygen intake. It is the single largest infectious cause of death in children worldwide.',
        symptoms: [
            'Productive cough with phlegm or pus',
            'Chest pain that worsens with breathing or coughing',
            'High fever with sweating and chills',
            'Shortness of breath and fatigue',
            'Nausea, vomiting, and diarrhoea',
            'Confusion (especially in older adults)',
        ],
        facts: [
            'Affects approximately 450 million people annually, about 7% of the world population (Wikipedia)',
            'Resulted in 3.0 million deaths in 2016, making it the 4th leading cause of death worldwide (Wikipedia)',
            'Largest single infectious cause of death in children — killed over 808,000 under-fives in 2017 (Wikipedia)',
            'Rates highest in children under 5 and adults over 75 years of age (Wikipedia)',
            'Occurs about five times more frequently in the developing world vs. developed world (Wikipedia)',
            'Caused primarily by viruses or bacteria; vaccines, handwashing, and not smoking help prevent it (Wikipedia)',
        ],
    },
];


export const NAV_SECTIONS = [
    { label: 'Health Conditions', items: ['COPD', 'Asthma', 'Lung Cancer', 'Sleep Apnea', 'Pneumonia'], section: 'topics' },
    { label: 'Dashboard', items: ['Overview', 'Medications', 'Breathing', 'Health Log', 'Harmonic Echo', 'Emergency'], section: 'dashboard' },
    { label: 'Tools', items: ['X-Ray Analysis', 'COPD Assistant'], section: 'tools' },
];
