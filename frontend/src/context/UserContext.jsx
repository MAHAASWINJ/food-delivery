import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const UserContext = createContext();

export function UserProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await API.get('/users');
      setUsers(res.data);
      // Auto-select first user if none selected
      const saved = localStorage.getItem('currentUserId');
      if (saved) {
        const user = res.data.find((u) => u.user_id === parseInt(saved));
        if (user) setCurrentUser(user);
        else if (res.data.length > 0) setCurrentUser(res.data[0]);
      } else if (res.data.length > 0) {
        setCurrentUser(res.data[0]);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectUser = (user) => {
    setCurrentUser(user);
    localStorage.setItem('currentUserId', user.user_id);
  };

  return (
    <UserContext.Provider value={{ users, currentUser, selectUser, loading, fetchUsers }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
