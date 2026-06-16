import { createContext, useContext, useState, useEffect } from 'react';
import { setApiContext } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const s = localStorage.getItem('rb_en_user');
    return s ? JSON.parse(s) : null;
  });
  const [groups, setGroups] = useState(() => {
    const s = localStorage.getItem('rb_en_groups');
    return s ? JSON.parse(s) : [];
  });
  const [activeGroup, setActiveGroupState] = useState(() => {
    const s = localStorage.getItem('rb_en_group');
    return s ? JSON.parse(s) : null;
  });

  useEffect(() => {
    setApiContext(user, activeGroup);
  }, [user, activeGroup]);

  useEffect(() => {
    if (user) localStorage.setItem('rb_en_user', JSON.stringify(user));
    else localStorage.removeItem('rb_en_user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('rb_en_groups', JSON.stringify(groups));
  }, [groups]);

  useEffect(() => {
    if (activeGroup) localStorage.setItem('rb_en_group', JSON.stringify(activeGroup));
    else localStorage.removeItem('rb_en_group');
  }, [activeGroup]);

  const login = (userData, groupsList = []) => {
    setUser(userData);
    setGroups(groupsList);
    localStorage.setItem('rb_en_saved_email', userData.userEmail);
  };

  const logout = () => {
    setUser(null);
    setGroups([]);
    setActiveGroupState(null);
  };

  const setActiveGroup = (group) => setActiveGroupState(group);

  const leaveGroup = () => setActiveGroupState(null);

  const addGroup = (group) => {
    setGroups((prev) => {
      if (prev.some((g) => g.groupCode === group.groupCode)) return prev;
      return [...prev, group];
    });
  };

  const updateUser = (data) => setUser(data);

  return (
    <AuthContext.Provider value={{
      user, groups, activeGroup, login, logout, setActiveGroup, leaveGroup, addGroup, updateUser, setGroups,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
