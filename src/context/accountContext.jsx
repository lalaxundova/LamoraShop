const signUp = (name, email, password) => {
  const newUser = { username: name, email, password };
  setUser(newUser);
  localStorage.setItem('currentUser', JSON.stringify(newUser));
  localStorage.setItem('users', JSON.stringify([...users, newUser]));
};

const login = (email, password) => {
  const found = users.find((u) => u.email === email && u.password === password);
  const activeUser = found || { username: email.split('@')[0], email, password };
  setUser(activeUser);
  localStorage.setItem('currentUser', JSON.stringify(activeUser));
};