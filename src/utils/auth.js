export const setAuthToken = (token) => {
  localStorage.setItem('token', token);
};

export const getAuthToken = () => {
  return localStorage.getItem('token');
};

export const setUser = (user) => {
  localStorage.setItem('user', JSON.stringify(user));
};

export const getUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export const setRestaurant = (restaurant) => {
  localStorage.setItem('restaurant', JSON.stringify(restaurant));
};

export const getRestaurant = () => {
  const restaurant = localStorage.getItem('restaurant');
  return restaurant ? JSON.parse(restaurant) : null;
};

export const removeAuth = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('restaurant');
};

export const isAuthenticated = () => {
  return !!getAuthToken();
};

export const getUserType = () => {
  const user = getUser();
  return user?.type || null;
};

export const isRestaurant = () => {
  return getUserType() === 'restaurant';
};

export const isCustomer = () => {
  return getUserType() === 'customer';
};
