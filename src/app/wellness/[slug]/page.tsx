import { notFound } from 'next/navigation';
import { Wind, Heart, ChevronRight, Clock, BookOpen, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { WELLNESS, WellnessItem } from '../../../lib/content';
import type { Metadata } from 'next';
import Link from 'next/link';

// Map category → URL slug
function toSlug(category: string): string {
    return category.toLowerCase().replace(/\s+/g, '-');
}

function fromSlug(slug: string): string {
    return slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

// Extended content per category
const EXTENDED_CONTENT: Record<string, {
    intro: string;
    sections: { heading: string; body: string }[];
    warning: string;
    readTime: number;
    img: string;
}> = {
    Nutrition: {
        readTime: 7,
        img: 'https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=1200&h=500&fit=crop',
        intro: 'What you eat every single day has a direct and measurable impact on your lung function, airway inflammation, and overall respiratory resilience. For people living with COPD, nutrition is not a secondary concern — it is a frontline intervention that can meaningfully slow the disease\'s progression and reduce the frequency of debilitating flare-ups.',
        sections: [
            {
                heading: 'Why Nutrition Matters for COPD',
                body: 'The lungs require a constant supply of oxygen and nutrients to perform the enormous mechanical and biochemical work of breathing. When the body is under chronic inflammatory stress — as it is in COPD — the nutritional demands are significantly higher than in a healthy person. Malnutrition is startlingly common in COPD: studies suggest that 20–40% of COPD patients in outpatient settings and up to 70% of hospitalised patients are malnourished. Low body weight accelerates muscle wasting, impairs the immune system, and worsens breathlessness during exercise.',
            },
            {
                heading: 'The Role of Anti-Inflammatory Foods',
                body: 'Chronic airway inflammation is at the heart of COPD pathology. Certain nutrients can measurably reduce this inflammation. Omega-3 fatty acids — abundant in fatty fish like salmon, mackerel, and sardines — inhibit the production of pro-inflammatory prostaglandins. Curcumin, the active compound in turmeric, has been shown in multiple studies to suppress NF-κB, a key driver of airway inflammation. Quercetin, found in apples, onions, and berries, acts as a natural bronchodilator and antioxidant scavenger, protecting alveolar tissue from oxidative damage caused by smoking history or air pollution.',
            },
            {
                heading: 'Macronutrients & Breathing Work',
                body: 'Not all calories are equal when it comes to breathing effort. The metabolism of carbohydrates produces more CO₂ per unit of oxygen consumed compared to fats and proteins. For COPD patients who already struggle to expel CO₂ due to air-trapping, a diet that is very high in refined carbohydrates can subtly worsen breathlessness. Complex carbohydrates — oats, sweet potatoes, legumes — are preferred because they digest slowly, produce less CO₂ spike, and provide sustained energy without the blood sugar crash that leaves patients feeling fatigued and breathless.',
            },
            {
                heading: 'Practical Meal Strategies',
                body: 'Many COPD patients find that eating is itself exhausting. A full stomach pushes up against the diaphragm, making breathing more laboured. Eating five to six small meals spaced throughout the day, rather than three large ones, minimises this mechanical burden. Consuming the most calorie-dense, protein-rich meal earlier in the day — when energy levels are higher — is a pragmatic strategy many pulmonary dieticians recommend. Soft, easy-to-chew foods reduce the energy spent on the act of eating itself. Preparing meals in bulk during high-energy windows prevents the fatigue of cooking from becoming a barrier to good nutrition.',
            },
        ],
        warning: 'Severe unintentional weight loss (more than 5% of body weight in one month) in a COPD patient is a red flag that warrants immediate medical review. Talk to your doctor about a referral to a pulmonary dietician.',
    },
    Sleep: {
        readTime: 8,
        img: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=1200&h=500&fit=crop',
        intro: 'Sleep is not a passive state — it is an active restorative process during which the body repairs tissue, consolidates immune memory, and regulates the hormonal systems that govern inflammation. For COPD patients, disturbed sleep is both extremely common and profoundly consequential, creating a vicious cycle in which worse sleep accelerates disease progression and worse lung function further disrupts sleep.',
        sections: [
            {
                heading: 'The Overlap Syndrome',
                body: 'When obstructive sleep apnea (OSA) coexists with COPD — a condition clinicians call "overlap syndrome" — the consequences are far more serious than either condition alone. During sleep, the normal loss of respiratory muscle tone is compounded by COPD\'s already-impaired airway mechanics and OSA\'s intermittent upper airway obstruction. The result is a profound nocturnal oxygen desaturation pattern with CO₂ retention that stresses the heart, brain, and every organ system. Studies consistently show that overlap syndrome patients have higher hospitalisation rates, higher pulmonary hypertension risk, and significantly shorter survival compared to patients with only one of the two conditions.',
            },
            {
                heading: 'Why COPD Disrupts Sleep Architecture',
                body: 'Even without OSA, COPD inherently disturbs sleep. Nocturnal coughing and airway secretions trigger repeated micro-arousals that fragment sleep stages, robbing patients of the deep, restorative slow-wave sleep (N3) and protective REM phases. Supplemental oxygen if prescribed should be continued faithfully through the night — interrupting it creates dangerous oxygen dips. Beta-agonist inhalers used too close to bedtime can cause heart palpitations and hyperactivity that delay sleep onset. Understanding these mechanisms helps patients and caregivers make intentional decisions about medication timing and environmental sleep hygiene.',
            },
            {
                heading: 'Evidence-Based Sleep Hygiene for COPD',
                body: 'Sleep hygiene for COPD patients extends beyond the standard advice of limiting screens before bed. Sleeping in a semi-recumbent position (30–45 degrees) significantly reduces gastroesophageal reflux — extremely common in COPD — and can ease the diaphragm\'s mechanical disadvantage. A cool, well-ventilated bedroom (around 18°C/65°F) improves both sleep quality and perceived breathlessness. For patients who use oxygen at night, ensuring the tubing is long enough to allow movement without pulling, and using a nasal cannula rather than a mask, dramatically improves comfort and compliance.',
            },
            {
                heading: 'When to Pursue a Sleep Study',
                body: 'Any COPD patient reporting excessive daytime sleepiness, morning headaches, witnessed apnoeas by a bed partner, or worsening oedema in the ankles and legs should be referred promptly for a sleep study (polysomnography or a home sleep apnoea test). These are not symptoms to dismiss — they are actionable signals that overlap syndrome may be at play. Early CPAP or BiPAP initiation has been shown to reduce COPD exacerbations, improve exercise tolerance, and in some studies, increase survival.',
            },
        ],
        warning: 'If you wake up with morning headaches frequently, feel unrefreshed despite a full night\'s sleep, or a partner reports you stop breathing during sleep, speak to your pulmonologist about a sleep study. These are diagnostic red flags, not normal COPD symptoms.',
    },
    Exercise: {
        readTime: 9,
        img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1200&h=500&fit=crop',
        intro: 'The instinct for many newly diagnosed COPD patients is to rest — to avoid any activity that triggers that frightening shortness of breath. This instinct, while entirely understandable, is unfortunately the opposite of what the evidence recommends. Carefully structured, supervised exercise is one of the most potent interventions available for COPD, with benefits that rival or exceed many pharmaceutical treatments.',
        sections: [
            {
                heading: 'Why Exercise Improves COPD Despite Breathlessness',
                body: 'The shortness of breath triggered by exercise in COPD is primarily due to dynamic hyperinflation — as breathing rate increases, air trapping worsens, and residual volume rises, mechanically disadvantaging the respiratory muscles. Regular aerobic training does not fix this hyperinflation directly, but it reduces the ventilatory demand for any given workload by improving the efficiency of peripheral muscle oxygen extraction. Put simply: for the same activity, a trained COPD patient\'s muscles require less oxygen — and therefore less ventilation — reducing the stress on already-compromised lungs.',
            },
            {
                heading: 'Endurance Training: The Foundation',
                body: 'Walking is the most evidence-based, universally accessible exercise for COPD patients of all severity grades. A brisk 20-30 minute walk five days a week has been shown in randomised trials to reduce hospitalisation rates, improve 6-minute walk distance, and meaningfully improve health-related quality of life scores. Patients who cannot tolerate continuous activity should use interval training — alternating 1-2 minutes of activity with 1-2 minutes of rest — which produces similar physiological adaptations with far less dyspnoea per session. Cycling, whether on a stationary bike or outdoors, is another excellent option because it involves continuous controlled breathing rather than the stop-start exertion of activities like stair climbing.',
            },
            {
                heading: 'Resistance Training: The Often-Overlooked Half',
                body: 'COPD causes significant skeletal muscle wasting — particularly in the quadriceps, which are critical for walking and stair climbing. The combination of aerobic training with twice-weekly resistance training produces superior outcomes compared to aerobic training alone. Simple bodyweight exercises such as sit-to-stand repetitions from a chair, wall push-ups, and calf raises performed with controlled breathing technique provide meaningful resistance training without requiring gym equipment. The key principle is to exhale during exertion and inhale during the recovery phase — this coordinated pattern reduces the risk of breath-holding and Valsalva manoeuvres that can transiently spike blood pressure.',
            },
            {
                heading: 'Pulmonary Rehabilitation: The Gold Standard',
                body: 'Structured pulmonary rehabilitation (PR) programmes, typically 6-8 weeks of supervised exercise, education, and psychosocial support, are the single most effective non-pharmacological intervention for stable COPD. Meta-analyses of over 65 randomised controlled trials confirm that PR reduces hospital admissions following exacerbations by 39%, reduces anxiety and depression, improves exercise capacity, and significantly improves quality of life across all GOLD severity grades. If you have COPD, ask your pulmonologist for a PR referral — it is a GOLD standard recommendation that is systematically underused.',
            },
        ],
        warning: 'Stop exercise immediately and seek medical attention if you experience chest pain, severe worsening breathlessness beyond your normal baseline, dizziness, palpitations, or coughing up blood. Never exercise during an active COPD exacerbation with increased sputum, fever, or significantly worsened baseline breathlessness.',
    },
    'Mental Health': {
        readTime: 7,
        img: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=1200&h=500&fit=crop',
        intro: 'The psychological burden of living with COPD is immense and systematically under-recognised. Up to 40% of COPD patients have clinically significant anxiety, and 25-42% have depression — rates that are two to three times higher than in age-matched peers with other chronic conditions. Yet fewer than a third of these patients receive any mental health treatment. This is not merely a quality-of-life issue: untreated anxiety and depression directly worsen COPD outcomes through behavioural, neurological, and physiological pathways.',
        sections: [
            {
                heading: 'The Breathlessness-Anxiety Cycle',
                body: 'Breathlessness activates the brain\'s threat detection systems with the same biological urgency as drowning. The amygdala triggers the sympathetic nervous system, releasing adrenaline that increases respiratory rate, heart rate, and muscle tension — physically worsening the breathlessness that triggered the response. Patients then avoid any activity that risks triggering breathlessness, leading to further deconditioning, which in turn lowers the threshold at which breathlessness occurs. This is the catastrophic spiral that defines anxiety in COPD, and breaking any point in this cycle — through breathing techniques, medication, or cognitive restructuring — can interrupt the whole vicious loop.',
            },
            {
                heading: 'Cognitive Behavioural Therapy for COPD',
                body: 'CBT is the most robustly evidence-based psychological intervention for anxiety and depression in COPD. It works by identifying and restructuring the catastrophic thought patterns ("I might suffocate") that amplify the perceived threat of breathlessness, replacing them with more balanced appraisals ("I am uncomfortable, but I am safe"). Randomised trials of CBT specifically adapted for COPD have shown significant reductions in anxiety, depression, and even hospital admission rates. The barrier is access — CBT-trained therapists with COPD expertise are rare — but digital CBT programmes specifically for respiratory conditions are increasingly available and have demonstrated efficacy in trials.',
            },
            {
                heading: 'Mindfulness and Breathlessness Tolerance',
                body: 'Mindfulness-based interventions teach patients to observe breathlessness with curiosity rather than fear — changing the relationship to the sensation rather than the sensation itself. Randomised pilot trials in COPD have shown reductions in perceived dyspnoea, anxiety scores, and emergency department visits. Mindfulness does not require prior meditation experience; structured 8-week MBSR (Mindfulness-Based Stress Reduction) programmes, available online, provide stepwise skill-building that is accessible even to patients with significant functional limitation.',
            },
            {
                heading: 'Social Connection as Medicine',
                body: 'Social isolation is both a consequence and an accelerant of COPD-related depression. Breathlessness limits activities, which limits social engagement, which worsens mood, which further reduces motivation to engage socially. COPD peer support groups — whether in-person pulmonary rehabilitation programmes or online communities — provide something clinicians cannot: the lived experience of someone who truly understands the exhaustion of gasping for breath on a walk to the postbox. Research consistently shows that strong social support networks independently predict better COPD outcomes, fewer hospitalisations, and improved survival.',
            },
        ],
        warning: 'If you are experiencing persistent feelings of hopelessness, loss of interest in life, or thoughts of self-harm, please speak to your doctor urgently. These are medical symptoms that deserve treatment — not a sign of weakness. Anxiety and depression are common complications of COPD, not character flaws.',
    },
    Hydration: {
        readTime: 5,
        img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=1200&h=500&fit=crop',
        intro: 'Among the many lifestyle factors that influence COPD management, adequate hydration is perhaps the most simple, accessible, and underappreciated. Mucus — the body\'s primary airway defence against pathogens and debris — has a composition that is exquisitely sensitive to hydration status, and its physical properties directly determine how easily it can be cleared from the airways.',
        sections: [
            {
                heading: 'Mucus Rheology and Airway Clearance',
                body: 'Healthy airway mucus is approximately 97% water. When systemic hydration is adequate, airway surface liquid (ASL) maintains its ideal depth and viscosity, and the cilia — tiny hair-like projections lining the airways — can beat effectively at 1000 strokes per minute, sweeping mucus upward toward the throat. In COPD, cilia are already structurally damaged by smoking history and chronic inflammation. When dehydration thickens the mucus layer further, the remaining functional cilia are overwhelmed, mucus stagnates in the airways, and the risk of bacterial colonisation and infection increases dramatically. This is why many COPD exacerbations — triggered by respiratory infections — cluster in winter months when heating systems reduce indoor humidity and patients drink less fluid.',
            },
            {
                heading: 'Optimal Fluids and What to Avoid',
                body: 'Plain water is the gold standard. Warm or hot fluids — herbal teas, warm water with lemon, clear broths — are particularly effective because warmth independently assists mucociliary clearance by increasing ciliary beat frequency. Conversely, alcohol and caffeine are diuretics that increase urinary fluid loss and can worsen net hydration status. Patients on diuretics for cor pulmonale or heart failure need careful co-ordination with their cardiologist about fluid targets — the blanket "drink more water" advice requires modification in this context. For patients in dry climates or during heating season, room humidifiers — maintaining indoor humidity at 40-50% — meaningfully support airway surface liquid depth even independent of fluid intake.',
            },
            {
                heading: 'Reading Your Hydration Status',
                body: 'Thirst is a poor early indicator of dehydration — by the time thirst is perceived, body water is already depleted by 1-2%. Urine colour is a much more reliable guide: pale straw yellow indicates optimal hydration; dark yellow or amber indicates dehydration; clear colourless urine suggests over-hydration (which is also a concern in heart failure patients). Sputum character is perhaps the most clinically relevant indicator for COPD patients: thin, watery sputum that is easy to expectorate versus thick, ropy, difficult-to-clear sputum that lingers in the chest is often the first signal that additional fluid intake is needed.',
            },
        ],
        warning: 'Patients with cor pulmonale, heart failure, or severe kidney disease must discuss fluid targets with their doctor before significantly increasing intake. Overhydration in these conditions can worsen fluid retention and oedema. The guidance to "drink 2 litres daily" does not apply universally.',
    },
    Monitoring: {
        readTime: 6,
        img: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&h=500&fit=crop',
        intro: 'Self-monitoring is one of the most empowering skills a COPD patient can develop. It transforms the management of a complex chronic disease from a reactive, crisis-driven process into a proactive, data-informed partnership between patients and their healthcare team. At the centre of home monitoring is pulse oximetry — a technology that has become inexpensive, accessible, and remarkably informative when used correctly.',
        sections: [
            {
                heading: 'Understanding SpO₂: What the Numbers Mean',
                body: 'Pulse oximetry measures the percentage of hemoglobin molecules in arterial blood that are carrying oxygen — SpO₂. In healthy adults at sea level, a normal SpO₂ is 95-100%. For stable COPD patients, particularly those with more advanced disease, a baseline SpO₂ of 88-94% may be their normal due to chronic ventilation-perfusion mismatch. This is why knowing your personal baseline is crucial — an SpO₂ of 90% might be normal for one patient but a significant drop for another. What matters clinically is not the absolute number in isolation, but the change from your established baseline during rest, activity, and recovery.',
            },
            {
                heading: 'Exercise Desaturation: A Critical Indicator',
                body: 'SpO₂ at rest can be misleadingly reassuring in COPD. Many patients who maintain adequate oxygenation at rest experience significant desaturation during even mild exercise — walking to the bathroom or climbing stairs — that quickly resolves with rest. This exercise-induced desaturation is a powerful predictor of pulmonary hypertension, increased mortality risk, and need for supplemental oxygen. Checking SpO₂ both immediately after activity and after 2-3 minutes of rest gives far more useful clinical information than resting readings alone. Consistent post-exercise readings below 88% (or 4+ percentage point drops from your resting baseline) warrant urgent pulmonary review.',
            },
            {
                heading: 'Beyond Oximetry: The COPD Monitoring Toolkit',
                body: 'Effective COPD self-monitoring extends well beyond the pulse oximeter. Peak flow meters, while less specific than spirometry, can detect day-to-day airway variability in patients with a significant asthma component. Symptom diaries — rating dyspnoea on the Borg scale before and after activities, logging sputum colour changes, energy levels, and sleep quality — create a rich longitudinal dataset that is invaluable during clinical appointments. Many patients find that changes in sputum colour (clear → yellow → green) reliably predict exacerbations 48-72 hours before severe breathlessness develops, giving a critical window for early treatment intervention.',
            },
            {
                heading: 'Using Your Data Effectively',
                body: 'Raw numbers without context and action are merely interesting, not useful. Create a simple daily log — a notebook, a phone note, or a health app — recording your morning SpO₂, peak flow (if using), symptom rating, and medication adherence. Bring this log to every clinical appointment. Establish a clear written COPD action plan with your doctor that specifies exactly which changes in readings or symptoms should trigger: (1) a call to your GP, (2) starting an oral steroid rescue pack, (3) calling for emergency services. This written action plan reduces unnecessary emergency admissions while ensuring dangerous deteriorations are not dismissed.',
            },
        ],
        warning: 'A single low oximetry reading is not cause for immediate alarm — cold fingers, nail polish, poor peripheral circulation, and sensor positioning can all create falsely low readings. Warm your hands, reposition the probe, and take 3 consecutive readings. If readings remain consistently below 88% with symptoms of deterioration — increased breathlessness, confusion, cyanosis around lips — seek emergency care immediately.',
    },
};

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const item = WELLNESS.find(w => toSlug(w.category) === slug);
    if (!item) return { title: 'Wellness Advice – RespiraHealth' };
    return {
        title: `${item.title} | RespiraHealth Wellness`,
        description: item.desc,
    };
}

export async function generateStaticParams() {
    return WELLNESS.map(w => ({ slug: toSlug(w.category) }));
}

const WELLNESS_COLORS: Record<string, string> = {
    Nutrition: '#10b981', Sleep: '#6366f1', Exercise: '#f59e0b',
    'Mental Health': '#ec4899', Hydration: '#0ea5e9', Monitoring: '#f97316',
};

export default async function WellnessPage({ params }: Props) {
    const { slug } = await params;
    const item: WellnessItem | undefined = WELLNESS.find(w => toSlug(w.category) === slug);
    if (!item) notFound();

    const extended = EXTENDED_CONTENT[item.category];
    const color = WELLNESS_COLORS[item.category] || '#00a9a5';
    const related = WELLNESS.filter(w => w.category !== item.category).slice(0, 3);

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, Arial, sans-serif' }}>

            {/* ── Navbar Strip ── */}
            <nav style={{ position: 'sticky', top: 0, zIndex: 40, background: 'rgba(255,255,255,0.97)', borderBottom: '1px solid #e5e7eb', backdropFilter: 'blur(12px)' }}>
                <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', height: 60, gap: '0.75rem' }}>
                    <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none' }}>
                        <div style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg,#00a9a5,#005f6b)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Wind size={17} color="white" />
                        </div>
                        <span style={{ fontWeight: 800, fontSize: '1rem', color: '#1a1a2e' }}>
                            respira<span style={{ color: '#00a9a5' }}>health</span>
                        </span>
                    </Link>
                    <span style={{ color: '#d1d5db', fontSize: '1rem' }}>/</span>
                    <span style={{ fontSize: '0.8rem', color: '#6b7280', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Heart size={13} style={{ color }} /> Wellness Advice
                    </span>
                    <span style={{ color: '#d1d5db', fontSize: '1rem' }}>/</span>
                    <span style={{ fontSize: '0.8rem', color, fontWeight: 600 }}>{item.category}</span>
                </div>
            </nav>

            {/* ── Hero ── */}
            <div style={{ position: 'relative', height: 420, overflow: 'hidden' }}>
                {extended?.img && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                        src={extended.img}
                        alt={item.category}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                )}
                <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.3) 55%, transparent 100%)` }} />
                <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(105deg, ${color}55 0%, transparent 60%)` }} />
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, maxWidth: 800, margin: '0 auto', padding: '0 1.5rem 2.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.85rem' }}>
                        <div style={{ width: 48, height: 48, borderRadius: 14, background: `${color}30`, border: `2px solid ${color}70`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', backdropFilter: 'blur(8px)' }}>
                            {item.icon}
                        </div>
                        <span style={{ color, background: `${color}25`, border: `1px solid ${color}60`, borderRadius: 999, padding: '3px 12px', fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em', backdropFilter: 'blur(8px)' }}>
                            {item.category}
                        </span>
                    </div>
                    <h1 style={{ color: 'white', fontWeight: 900, fontSize: 'clamp(1.5rem, 4vw, 2.4rem)', lineHeight: 1.2, marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
                        {item.title}
                    </h1>
                    <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1rem', lineHeight: 1.6, maxWidth: 620, marginBottom: '1.2rem' }}>
                        {item.desc}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(255,255,255,0.7)', fontSize: '0.78rem' }}>
                            <Clock size={13} /> {extended?.readTime || 6} min read
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(255,255,255,0.7)', fontSize: '0.78rem' }}>
                            <BookOpen size={13} /> Medically reviewed
                        </span>
                        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem' }}>Updated March 2026</span>
                    </div>
                </div>
            </div>

            {/* ── Main Content ── */}
            <div style={{ maxWidth: 1100, margin: '0 auto', padding: '3rem 1.5rem', display: 'grid', gridTemplateColumns: '1fr 300px', gap: '3rem', alignItems: 'start' }}>

                {/* ── Article ── */}
                <article>
                    {/* Key Takeaway Box */}
                    <div style={{ background: `${color}0f`, border: `1px solid ${color}30`, borderLeft: `4px solid ${color}`, borderRadius: 12, padding: '1.25rem 1.5rem', marginBottom: '2.5rem' }}>
                        <p style={{ fontSize: '0.72rem', fontWeight: 800, color, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.5rem' }}>Key Takeaway</p>
                        <p style={{ fontSize: '1rem', color: '#1a1a2e', lineHeight: 1.7, fontWeight: 500 }}>{item.desc}</p>
                    </div>

                    {/* Intro paragraph */}
                    <p style={{ fontSize: '1.05rem', color: '#374151', lineHeight: 1.85, marginBottom: '2rem', fontWeight: 400 }}>
                        {extended?.intro || item.content}
                    </p>

                    {/* Extended sections */}
                    {extended?.sections.map((sec, i) => (
                        <div key={i} style={{ marginBottom: '2.5rem' }}>
                            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1a1a2e', marginBottom: '0.85rem', letterSpacing: '-0.01em', paddingBottom: '0.5rem', borderBottom: `2px solid ${color}25` }}>
                                {sec.heading}
                            </h2>
                            <p style={{ fontSize: '0.97rem', color: '#4b5563', lineHeight: 1.9 }}>
                                {sec.body}
                            </p>
                        </div>
                    ))}

                    {/* Tips Section */}
                    <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 16, padding: '1.75rem', marginBottom: '2rem', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1a1a2e', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ width: 28, height: 28, borderRadius: 8, background: `${color}20`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }}>{item.icon}</span>
                            Practical Tips
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                            {item.tips.map((tip, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                                    <CheckCircle size={17} style={{ color, flexShrink: 0, marginTop: 2 }} />
                                    <span style={{ fontSize: '0.93rem', color: '#374151', lineHeight: 1.65 }}>{tip}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Warning / When to Call Doctor */}
                    {extended?.warning && (
                        <div style={{ background: '#fef3c7', border: '1px solid #fcd34d', borderLeft: '4px solid #f59e0b', borderRadius: 12, padding: '1.25rem 1.5rem', marginBottom: '2rem' }}>
                            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                                <AlertCircle size={18} style={{ color: '#d97706', flexShrink: 0, marginTop: 1 }} />
                                <div>
                                    <p style={{ fontSize: '0.72rem', fontWeight: 800, color: '#d97706', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.4rem' }}>When to Seek Medical Advice</p>
                                    <p style={{ fontSize: '0.9rem', color: '#92400e', lineHeight: 1.7 }}>{extended.warning}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Back link */}
                    <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: '1.5rem', marginTop: '1rem' }}>
                        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: color, fontWeight: 600, fontSize: '0.88rem', textDecoration: 'none' }}>
                            <ArrowLeft size={15} /> Back to RespiraHealth
                        </Link>
                    </div>
                </article>

                {/* ── Sidebar ── */}
                <aside style={{ position: 'sticky', top: 80, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                    {/* Quick Facts */}
                    <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 14, padding: '1.25rem', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                        <p style={{ fontSize: '0.72rem', fontWeight: 800, color, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1rem' }}>At a Glance</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {item.tips.slice(0, 3).map((tip, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                                    <span style={{ width: 20, height: 20, borderRadius: 6, background: `${color}20`, color, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 800, flexShrink: 0 }}>{i + 1}</span>
                                    <span style={{ fontSize: '0.8rem', color: '#374151', lineHeight: 1.5 }}>{tip}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* AI Assistant CTA */}
                    <div style={{ background: `linear-gradient(135deg, ${color}15, ${color}05)`, border: `1px solid ${color}30`, borderRadius: 14, padding: '1.25rem' }}>
                        <div style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>💬</div>
                        <p style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1a1a2e', marginBottom: '0.4rem' }}>Questions about {item.category.toLowerCase()}?</p>
                        <p style={{ fontSize: '0.78rem', color: '#6b7280', lineHeight: 1.5, marginBottom: '0.85rem' }}>Ask Dr. COPD — our AI assistant for personalised respiratory guidance.</p>
                        <Link
                            href="/?tool=chat"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: color, color: 'white', borderRadius: 999, padding: '0.45rem 1rem', fontSize: '0.78rem', fontWeight: 700, textDecoration: 'none' }}
                        >
                            Ask AI Assistant <ChevronRight size={13} />
                        </Link>
                    </div>

                    {/* Related */}
                    <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 14, padding: '1.25rem', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                        <p style={{ fontSize: '0.72rem', fontWeight: 800, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1rem' }}>More Wellness Topics</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {related.map((r, i) => (
                                <Link
                                    key={i}
                                    href={`/wellness/${toSlug(r.category)}`}
                                    style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.6rem 0.75rem', borderRadius: 10, background: '#f9fafb', textDecoration: 'none', transition: 'background 0.15s' }}
                                >
                                    <span style={{ width: 32, height: 32, borderRadius: 9, background: `${WELLNESS_COLORS[r.category] || '#00a9a5'}18`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>{r.icon}</span>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', lineHeight: 1.3 }}>{r.category}</span>
                                    <ChevronRight size={13} style={{ color: '#9ca3af', marginLeft: 'auto', flexShrink: 0 }} />
                                </Link>
                            ))}
                        </div>
                    </div>

                </aside>
            </div>

            {/* ── Footer ── */}
            <footer style={{ background: '#1a1a2e', color: 'white', padding: '1.5rem', textAlign: 'center' }}>
                <p style={{ fontSize: '0.73rem', color: '#6b7280' }}>
                    This content is for informational purposes only and does not constitute medical advice. Always consult a healthcare professional regarding your condition.
                </p>
                <p style={{ fontSize: '0.73rem', color: '#4b5563', marginTop: 4 }}>© 2026 RespiraHealth</p>
            </footer>
        </div>
    );
}
