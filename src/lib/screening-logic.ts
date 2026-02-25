
export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Emergency';

export interface Question {
    id: string;
    text: string;
    type: 'yes_no' | 'scale' | 'multi_choice';
    options?: string[];
    next: (answer: string) => string | null; // returns next question ID or null if finished
}

export interface ScreeningState {
    currentQuestionId: string | null;
    answers: Record<string, string>;
    isComplete: boolean;
    riskLevel?: RiskLevel;
    riskReason?: string;
}

export const INITIAL_QUESTION_ID = 'welcome';

export const QUESTIONS: Record<string, Question> = {
    welcome: {
        id: 'welcome',
        text: "Hello. I'm here to help you understand your risk for COPD (Chronic Obstructive Pulmonary Disease). Please remember: I am an AI assistant, not a doctor. This is a screening tool, not a medical diagnosis.\n\nAre you ready to begin?",
        type: 'yes_no',
        next: (answer) => (answer.toLowerCase() === 'yes' ? 'age' : 'cancel'),
    },
    cancel: {
        id: 'cancel',
        text: "No problem. Feel free to come back whenever you're ready. Take care!",
        type: 'multi_choice',
        options: ['Restart'],
        next: () => 'welcome',
    },
    age: {
        id: 'age',
        text: "Let's start with a few basics. are you over 40 years old?",
        type: 'yes_no',
        next: () => 'smoking_history',
    },
    smoking_history: {
        id: 'smoking_history',
        text: "Have you smoked at least 100 cigarettes in your entire life?",
        type: 'yes_no',
        next: () => 'exposure',
    },
    exposure: {
        id: 'exposure',
        text: "Have you worked around chemicals, dust, or fumes, or lived with heavy indoor smoke for a significant period?",
        type: 'yes_no',
        next: () => 'symptom_breath',
    },
    symptom_breath: {
        id: 'symptom_breath',
        text: "Do you get short of breath walking up a slight hill or hurrying on level ground?",
        type: 'yes_no',
        next: () => 'symptom_cough',
    },
    symptom_cough: {
        id: 'symptom_cough',
        text: "Do you cough several times on most days?",
        type: 'yes_no',
        next: () => 'symptom_phlegm',
    },
    symptom_phlegm: {
        id: 'symptom_phlegm',
        text: "Do you bring up phlegm or mucus on most days?",
        type: 'yes_no',
        next: () => 'symptom_wheeze',
    },
    symptom_wheeze: {
        id: 'symptom_wheeze',
        text: "Does your chest sound wheezy or whistling?",
        type: 'yes_no',
        next: () => 'impact_activity',
    },
    impact_activity: {
        id: 'impact_activity',
        text: "Does your breathing limit your daily activities (like grocery shopping or getting dressed)?",
        type: 'yes_no',
        next: () => null, // End of questions
    },
};

export function calculateRisk(answers: Record<string, string>): { level: RiskLevel; reason: string } {
    const ageOver40 = answers['age'] === 'yes';
    const smoker = answers['smoking_history'] === 'yes';
    const exposure = answers['exposure'] === 'yes';

    const symptoms = [
        answers['symptom_breath'],
        answers['symptom_cough'],
        answers['symptom_phlegm'],
        answers['symptom_wheeze']
    ].filter(a => a === 'yes').length;

    const activityLimited = answers['impact_activity'] === 'yes';

    // Emergency / Red Flags check (in a real app, this might be asked earlier or monitored)
    // For this flow, we assume no immediate emergency unless stated, 
    // but if the user *typed* "I can't breathe", the UI should catch it. 
    // Here we rely on structured answers.

    // High Risk Logic
    if (activityLimited && (smoker || symptoms >= 3)) {
        return {
            level: 'High',
            reason: "You reported significant activity limitation combined with other strong risk factors. This suggests a higher likelihood of COPD or another respiratory condition."
        };
    }
    if (smoker && symptoms >= 3) {
        return {
            level: 'High',
            reason: "Long-term smoking history combined with multiple frequent symptoms is a strong indicator of potential COPD."
        };
    }

    // Moderate Risk Logic
    if (symptoms >= 3) {
        return {
            level: 'Moderate',
            reason: "You reported several consistent symptoms (cough, phlegm, breathlessness). Even without smoking, this warrants a check-up."
        };
    }
    if ((smoker || exposure) && symptoms >= 1) {
        return {
            level: 'Moderate',
            reason: "You have known risk factors (smoking or exposure) and are starting to show symptoms. Early detection is key."
        };
    }
    if (ageOver40 && (smoker || exposure)) {
        return {
            level: 'Moderate',
            reason: "Age and exposure history put you at risk, even if symptoms are currently mild."
        };
    }

    // Low Risk Logic
    return {
        level: 'Low',
        reason: "Your responses suggest a low risk profile at this time. However, always consult a doctor if things change."
    };
}
