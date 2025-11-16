import React, { createContext, useMemo, useReducer } from 'react';

export type GoalOption =
  | 'Weight Loss'
  | 'Stress Reduction'
  | 'Better Sleep'
  | 'Muscle Gain'
  | 'Flexibility'
  | 'Mental Clarity';

export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type Focus = 'physical' | 'mental' | 'both';

export type UserPreferences = {
  fitnessLevel: FitnessLevel;
  focus: Focus;
};

export type UserProfile = {
  name: string;
  age: number | null;
  goals: GoalOption[];
  preferences: UserPreferences;
};

type ProfileAction =
  | { type: 'SET_NAME'; payload: string }
  | { type: 'SET_AGE'; payload: number | null }
  | { type: 'SET_GOALS'; payload: GoalOption[] }
  | { type: 'SET_PREFERENCES'; payload: Partial<UserPreferences> }
  | { type: 'SET_PROFILE'; payload: Partial<UserProfile> }
  | { type: 'RESET_PROFILE' };

export type UserContextValue = {
  profile: UserProfile;
  dispatch: React.Dispatch<ProfileAction>;
};

const defaultProfile: UserProfile = {
  name: '',
  age: null,
  goals: [],
  preferences: {
    fitnessLevel: 'beginner',
    focus: 'both',
  },
};

export const profileReducer = (state: UserProfile, action: ProfileAction): UserProfile => {
  switch (action.type) {
    case 'SET_NAME':
      return { ...state, name: action.payload };
    case 'SET_AGE':
      return { ...state, age: action.payload };
    case 'SET_GOALS':
      return { ...state, goals: action.payload };
    case 'SET_PREFERENCES':
      return { ...state, preferences: { ...state.preferences, ...action.payload } };
    case 'SET_PROFILE':
      return { ...state, ...action.payload };
    case 'RESET_PROFILE':
      return defaultProfile;
    default:
      return state;
  }
};

export const UserContext = createContext<UserContextValue>({
  profile: defaultProfile,
  dispatch: () => {},
});

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, dispatch] = useReducer(profileReducer, defaultProfile);

  const value = useMemo(() => ({ profile, dispatch }), [profile]);

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUser = () => React.useContext(UserContext);
