import React, { createContext, useMemo, useState } from 'react';

export type Goals = 'fitness' | 'mental health' | 'nutrition' | 'sleep';

export type Profile = {
  name: string;
  age: string;
  goals: Goals[];
};

export type UserContextValue = {
  profile: Profile;
  updateProfile: (data: Partial<Profile>) => void;
};

const defaultProfile: Profile = {
  name: '',
  age: '',
  goals: [],
};

export const UserContext = createContext<UserContextValue>({
  profile: defaultProfile,
  updateProfile: () => {},
});

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<Profile>(defaultProfile);

  const updateProfile = (data: Partial<Profile>) => setProfile((p) => ({ ...p, ...data }));

  const value = useMemo(() => ({ profile, updateProfile }), [profile]);

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUser = () => React.useContext(UserContext);
