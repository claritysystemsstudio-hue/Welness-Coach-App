import { profileReducer, UserProfile, GoalOption, FitnessLevel, Focus } from '../../src/contexts/UserContext';

describe('profileReducer', () => {
  const defaultProfile: UserProfile = {
    name: '',
    age: null,
    goals: [],
    preferences: {
      fitnessLevel: 'beginner',
      focus: 'both',
    },
  };

  it('should set name', () => {
    const result = profileReducer(defaultProfile, { type: 'SET_NAME', payload: 'John' });
    expect(result.name).toBe('John');
    expect(result.age).toBe(null);
  });

  it('should set age', () => {
    const result = profileReducer(defaultProfile, { type: 'SET_AGE', payload: 30 });
    expect(result.age).toBe(30);
    expect(result.name).toBe('');
  });

  it('should set goals', () => {
    const goals: GoalOption[] = ['Weight Loss', 'Stress Reduction'];
    const result = profileReducer(defaultProfile, { type: 'SET_GOALS', payload: goals });
    expect(result.goals).toEqual(goals);
    expect(result.goals.length).toBe(2);
  });

  it('should set preferences partially', () => {
    const result = profileReducer(defaultProfile, {
      type: 'SET_PREFERENCES',
      payload: { fitnessLevel: 'advanced' as FitnessLevel },
    });
    expect(result.preferences.fitnessLevel).toBe('advanced');
    expect(result.preferences.focus).toBe('both');
  });

  it('should set entire profile', () => {
    const newProfile: Partial<UserProfile> = {
      name: 'Jane',
      age: 25,
      goals: ['Better Sleep', 'Mental Clarity'],
      preferences: { fitnessLevel: 'intermediate', focus: 'mental' },
    };
    const result = profileReducer(defaultProfile, { type: 'SET_PROFILE', payload: newProfile });
    expect(result.name).toBe('Jane');
    expect(result.age).toBe(25);
    expect(result.goals.length).toBe(2);
    expect(result.preferences.fitnessLevel).toBe('intermediate');
    expect(result.preferences.focus).toBe('mental');
  });

  it('should reset profile to default', () => {
    const modifiedProfile: UserProfile = {
      name: 'Alice',
      age: 28,
      goals: ['Muscle Gain'],
      preferences: { fitnessLevel: 'advanced', focus: 'physical' },
    };
    const result = profileReducer(modifiedProfile, { type: 'RESET_PROFILE' });
    expect(result).toEqual(defaultProfile);
  });

  it('should return state unchanged for unknown action', () => {
    const result = profileReducer(defaultProfile, { type: 'UNKNOWN' } as any);
    expect(result).toEqual(defaultProfile);
  });
});
