import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Login.css'
import logo from '../assets/logo.png'


export default function Login() {
  const [account, setAccount] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    // Gọi API login từ backend
    try {
      const response = await fetch('http://localhost:5198/api/account/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          TaiKhoan: account,
          MatKhau: password
        })
      });

      const data = await response.json();

      if (data.success) {
        // Lưu thông tin vào localStorage
        localStorage.setItem('user', JSON.stringify({
          TaiKhoan: account,
          MatKhau: password,
          role: data.role,
          ghiChu: data.ghiChu
        }));

        // Điều hướng theo role
        // Admin = Khoa Chống Nhiễm Khuẩn (CNK) → quản lý dụng cụ
        // User  = Các khoa lâm sàng → đăng ký mượn dụng cụ
        if (data.role === 'Admin') {
          navigate('/admin');
        } else {
          navigate('/user');
        }
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Không thể kết nối tới server: ' + err.message);
      console.error('Login error:', err);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <img src={logo} alt="Logo" className="login-logo" />
          <h1 className="login-title">Đăng nhập</h1>
        </div>
        <form className="login-form" onSubmit={handleLogin}>
          <div className="input-group">
            <input
              type="text"
              placeholder="Tài khoản"
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <input
              type="password"
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p style={{ color: 'red', fontSize: '14px' }}>{error}</p>}
          <button type="submit" className="login-button">Đăng nhập</button>
        </form>
      </div>
    </div>
  );
}