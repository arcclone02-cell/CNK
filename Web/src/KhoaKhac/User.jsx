import { useNavigate } from 'react-router-dom';
import { useMemo } from 'react';

export default function UserDashboard() {
  const navigate = useNavigate();
  
  const user = useMemo(() => {
    const userInfo = localStorage.getItem('user');
    if (!userInfo) {
      navigate('/');
      return null;
    }
    return JSON.parse(userInfo);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div style={{ padding: '50px', textAlign: 'center' }}>
      <h1>Giao diện dành cho USER</h1>
      {user && <p>Xin chào: <strong>{user.taiKhoan}</strong></p>}
      <p>Chức năng đang được phát triển...</p>
      <button 
        onClick={handleLogout}
        style={{
          padding: '10px 20px',
          marginTop: '20px',
          backgroundColor: '#3182ce',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        Đăng xuất
      </button>
    </div>
  );
}