// Initialize admin user if not exists
export const initAdminUser = () => {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const adminExists = users.find((u: any) => u.email === 'admin@test.com');
  
  if (!adminExists) {
    const adminUser = {
      id: 'admin-1',
      email: 'admin@test.com',
      password: 'admin123',
      name: 'Admin',
      phone: '',
      address: '',
      isAdmin: true,
    };
    
    users.push(adminUser);
    localStorage.setItem('users', JSON.stringify(users));
    console.log('Admin user created - Email: admin@test.com, Password: admin123');
  }
};
