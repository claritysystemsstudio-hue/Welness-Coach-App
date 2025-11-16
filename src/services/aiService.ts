import OpenAI from 'openai';
import { UserProfile } from '../contexts/UserContext';

export type PlanSection = {
  title: string;
  icon: string;
  items: string[];
};

export type WellnessPlan = {
  id: string;
  title: string;
  createdAt: Date;
  sections: PlanSection[];
};

const getMockPlan = (profile: UserProfile): WellnessPlan => {
  const focusText = profile.preferences.focus === 'both' ? 'holistic' : profile.preferences.focus;
  return {
    id: `mock-${Date.now()}`,
    title: `${profile.name}'s ${focusText.charAt(0).toUpperCase() + focusText.slice(1)} Wellness Plan`,
    createdAt: new Date(),
    sections: [
      {
        title: 'Morning Routine',
        icon: 'sunny-outline',
        items: [
          'Wake up at 7:00 AM and hydrate with 16oz water',
          '10-minute mindfulness meditation',
          'Light stretching (5-10 minutes)',
          'Healthy breakfast with protein and whole grains',
        ],
      },
      {
        title: 'Exercise',
        icon: 'fitness-outline',
        items:
          profile.preferences.fitnessLevel === 'beginner'
            ? ['20-minute brisk walk', '5-minute bodyweight exercises', 'Rest between sets as needed']
            : profile.preferences.fitnessLevel === 'intermediate'
            ? ['30-minute cardio (running or cycling)', '15-minute strength training', '5-minute cool-down stretches']
            : ['45-minute HIIT workout', '20-minute strength training', '10-minute yoga cooldown'],
      },
      {
        title: 'Nutrition',
        icon: 'nutrition-outline',
        items: [
          'Breakfast: Oatmeal with berries and nuts',
          'Lunch: Grilled chicken salad with quinoa',
          'Snack: Greek yogurt with honey',
          'Dinner: Salmon with roasted vegetables',
          'Drink 8 glasses of water throughout the day',
        ],
      },
      {
        title: 'Mental Wellness',
        icon: 'heart-outline',
        items: [
          'Practice gratitude journaling (5 minutes)',
          'Take breaks every 90 minutes during work',
          'Limit screen time before bed',
          'Connect with a friend or loved one',
        ],
      },
      {
        title: 'Evening Routine',
        icon: 'moon-outline',
        items: [
          'Dinner by 7:00 PM',
          'Light walk after dinner (10-15 minutes)',
          'Wind down with reading or relaxing music',
          'Prepare for next day (5 minutes)',
          'Lights out by 10:30 PM for 7-8 hours sleep',
        ],
      },
    ],
  };
};

const parsePlanFromAI = (aiResponse: string, profile: UserProfile): WellnessPlan => {
  const lines = aiResponse.split('\n').filter((l) => l.trim());
  const sections: PlanSection[] = [];
  let currentSection: PlanSection | null = null;

  const iconMap: { [key: string]: string } = {
    morning: 'sunny-outline',
    exercise: 'fitness-outline',
    workout: 'fitness-outline',
    nutrition: 'nutrition-outline',
    meal: 'nutrition-outline',
    mental: 'heart-outline',
    mindfulness: 'heart-outline',
    evening: 'moon-outline',
    night: 'moon-outline',
    sleep: 'bed-outline',
  };

  for (const line of lines) {
    if (line.startsWith('##') || line.startsWith('**')) {
      if (currentSection) sections.push(currentSection);
      const title = line.replace(/^##\s*/, '').replace(/^\*\*/, '').replace(/\*\*$/, '').trim();
      const lowerTitle = title.toLowerCase();
      let icon = 'list-outline';
      for (const [key, val] of Object.entries(iconMap)) {
        if (lowerTitle.includes(key)) {
          icon = val;
          break;
        }
      }
      currentSection = { title, icon, items: [] };
    } else if (line.startsWith('-') || line.startsWith('•') || /^\d+\./.test(line)) {
      const item = line.replace(/^[-•]\s*/, '').replace(/^\d+\.\s*/, '').trim();
      if (currentSection && item) currentSection.items.push(item);
    }
  }
  if (currentSection) sections.push(currentSection);

  const focusText = profile.preferences.focus === 'both' ? 'holistic' : profile.preferences.focus;
  return {
    id: `ai-${Date.now()}`,
    title: `${profile.name}'s ${focusText.charAt(0).toUpperCase() + focusText.slice(1)} Wellness Plan`,
    createdAt: new Date(),
    sections: sections.length > 0 ? sections : getMockPlan(profile).sections,
  };
};

export const generateWellnessPlan = async (profile: UserProfile): Promise<WellnessPlan> => {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey || apiKey === 'your_openai_api_key_here') {
    console.log('No valid OpenAI API key found, using mock plan');
    return getMockPlan(profile);
  }

  try {
    const openai = new OpenAI({ apiKey, dangerouslyAllowBrowser: true });

    const goalsText = profile.goals.join(', ');
    const prompt = `Generate a daily wellness plan for ${profile.name}, a ${profile.age}-year-old ${profile.preferences.fitnessLevel} focusing on ${profile.preferences.focus} wellness.

Goals: ${goalsText}

Create a concise plan with these sections:
- Morning Routine
- Exercise (suitable for ${profile.preferences.fitnessLevel} level)
- Nutrition
- Mental Wellness
- Evening Routine

Format each section with a heading (## Section Name) followed by bullet points. Keep it practical and actionable.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 800,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error('No response from OpenAI');

    return parsePlanFromAI(content, profile);
  } catch (error) {
    console.error('AI plan generation failed, using mock plan:', error);
    return getMockPlan(profile);
  }
};
