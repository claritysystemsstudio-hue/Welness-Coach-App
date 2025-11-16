import { generateWellnessPlan } from '../../src/services/aiService';
import { UserProfile } from '../../src/contexts/UserContext';
import OpenAI from 'openai';

jest.mock('openai');

describe('aiService', () => {
  const mockProfile: UserProfile = {
    name: 'Alice',
    age: 30,
    goals: ['Weight Loss', 'Better Sleep'],
    preferences: {
      fitnessLevel: 'intermediate',
      focus: 'both',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    delete (process.env as any).OPENAI_API_KEY;
  });

  it('should generate mock plan when API key is missing', async () => {
    const plan = await generateWellnessPlan(mockProfile);

    expect(plan).toBeDefined();
    expect(plan.title).toContain('Alice');
    expect(plan.title).toContain('Holistic');
    expect(plan.sections.length).toBeGreaterThan(0);
    expect(plan.sections[0].title).toBe('Morning Routine');
  });

  it('should generate mock plan when API key is placeholder', async () => {
    (process.env as any).OPENAI_API_KEY = 'your_openai_api_key_here';
    const plan = await generateWellnessPlan(mockProfile);

    expect(plan).toBeDefined();
    expect(plan.title).toContain('Alice');
    expect(plan.sections.length).toBeGreaterThan(0);
  });

  it('should call OpenAI API with valid key', async () => {
    (process.env as any).OPENAI_API_KEY = 'sk-test123';

    const mockCreate = jest.fn().mockResolvedValue({
      choices: [
        {
          message: {
            content: `## Morning Routine
- Wake up at 7 AM
- Drink water

## Exercise
- 30 min cardio
- Stretching`,
          },
        },
      ],
    });

    (OpenAI as jest.MockedClass<typeof OpenAI>).mockImplementation(
      () =>
        ({
          chat: {
            completions: {
              create: mockCreate,
            },
          },
        } as any)
    );

    const plan = await generateWellnessPlan(mockProfile);

    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'gpt-3.5-turbo',
        messages: expect.arrayContaining([
          expect.objectContaining({
            role: 'user',
            content: expect.stringContaining('Alice'),
          }),
        ]),
      })
    );

    expect(plan).toBeDefined();
    expect(plan.sections.length).toBeGreaterThan(0);
  });

  it('should fall back to mock plan if OpenAI API fails', async () => {
    (process.env as any).OPENAI_API_KEY = 'sk-test123';

    const mockCreate = jest.fn().mockRejectedValue(new Error('API Error'));

    (OpenAI as jest.MockedClass<typeof OpenAI>).mockImplementation(
      () =>
        ({
          chat: {
            completions: {
              create: mockCreate,
            },
          },
        } as any)
    );

    const plan = await generateWellnessPlan(mockProfile);

    expect(mockCreate).toHaveBeenCalled();
    expect(plan).toBeDefined();
    expect(plan.title).toContain('Alice');
    expect(plan.sections.length).toBeGreaterThan(0);
  });

  it('should generate plan for beginner fitness level', async () => {
    const beginnerProfile: UserProfile = {
      ...mockProfile,
      preferences: { ...mockProfile.preferences, fitnessLevel: 'beginner' },
    };

    const plan = await generateWellnessPlan(beginnerProfile);

    expect(plan).toBeDefined();
    const exerciseSection = plan.sections.find((s) => s.title === 'Exercise');
    expect(exerciseSection).toBeDefined();
    expect(exerciseSection?.items.some((item) => item.toLowerCase().includes('walk'))).toBe(true);
  });

  it('should generate plan for advanced fitness level', async () => {
    const advancedProfile: UserProfile = {
      ...mockProfile,
      preferences: { ...mockProfile.preferences, fitnessLevel: 'advanced' },
    };

    const plan = await generateWellnessPlan(advancedProfile);

    expect(plan).toBeDefined();
    const exerciseSection = plan.sections.find((s) => s.title === 'Exercise');
    expect(exerciseSection).toBeDefined();
    expect(exerciseSection?.items.some((item) => item.toLowerCase().includes('hiit') || item.toLowerCase().includes('workout'))).toBe(true);
  });
});
